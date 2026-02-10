import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/client';
import { createAdminClient } from '@/lib/supabase/admin';
import { generateInvoiceNumber } from '@/lib/utils';
import Stripe from 'stripe';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!,
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('Webhook signature verification failed:', message);
    return NextResponse.json(
      { error: `Webhook signature verification failed: ${message}` },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const invoiceId = session.metadata?.invoice_id;

        if (invoiceId) {
          // Update the invoice status to paid
          const { error: invoiceError } = await supabase
            .from('invoices')
            .update({
              status: 'paid',
              paid_at: new Date().toISOString(),
              stripe_invoice_id: session.id,
            })
            .eq('id', invoiceId);

          if (invoiceError) {
            console.error('Error updating invoice:', invoiceError.message);
          }

          // Create a payment record
          const { error: paymentError } = await supabase
            .from('payments')
            .insert({
              invoice_id: invoiceId,
              amount: session.amount_total ?? 0,
              stripe_payment_intent_id:
                typeof session.payment_intent === 'string'
                  ? session.payment_intent
                  : session.payment_intent?.id ?? null,
              status: 'succeeded',
              paid_at: new Date().toISOString(),
            });

          if (paymentError) {
            console.error('Error creating payment record:', paymentError.message);
          }
        } else if (session.metadata?.type === 'package') {
          // A package was purchased -- create an invoice record for it
          const { error: invoiceError } = await supabase
            .from('invoices')
            .insert({
              invoice_number: generateInvoiceNumber(),
              client_id: session.metadata.user_id,
              provider_id: session.metadata.provider_id,
              type: 'one_time',
              subtotal: session.amount_total ?? 0,
              tax: 0,
              total: session.amount_total ?? 0,
              status: 'paid',
              due_date: new Date().toISOString(),
              paid_at: new Date().toISOString(),
              stripe_invoice_id: session.id,
            });

          if (invoiceError) {
            console.error('Error creating invoice for package:', invoiceError.message);
          }
        }
        break;
      }

      case 'invoice.paid': {
        const stripeInvoice = event.data.object as Stripe.Invoice;

        // In Stripe SDK v20+, subscription lives under parent.subscription_details
        const subscriptionDetails = stripeInvoice.parent?.subscription_details;
        const subscriptionRef = subscriptionDetails?.subscription;
        const subscriptionId =
          typeof subscriptionRef === 'string'
            ? subscriptionRef
            : subscriptionRef?.id;

        if (subscriptionId) {
          // Find the local subscription by stripe_subscription_id
          const { data: subscription } = await supabase
            .from('subscriptions')
            .select('id, client_id, provider_id, service_id')
            .eq('stripe_subscription_id', subscriptionId)
            .single();

          if (subscription) {
            const taxAmount = (stripeInvoice.total ?? 0) - (stripeInvoice.subtotal ?? 0);

            // Create an invoice record for the subscription payment
            const { data: invoice } = await supabase
              .from('invoices')
              .insert({
                invoice_number: generateInvoiceNumber(),
                client_id: subscription.client_id,
                provider_id: subscription.provider_id,
                subscription_id: subscription.id,
                type: 'recurring',
                subtotal: stripeInvoice.amount_paid ?? 0,
                tax: taxAmount > 0 ? taxAmount : 0,
                total: stripeInvoice.amount_paid ?? 0,
                status: 'paid',
                due_date: new Date().toISOString(),
                paid_at: new Date().toISOString(),
                stripe_invoice_id: stripeInvoice.id,
              })
              .select()
              .single();

            if (invoice) {
              // In Stripe SDK v20+, payment_intent is accessed via payments list
              const firstPayment = stripeInvoice.payments?.data?.[0];
              const paymentIntentRef = firstPayment?.payment?.payment_intent;
              const paymentIntentId =
                typeof paymentIntentRef === 'string'
                  ? paymentIntentRef
                  : paymentIntentRef?.id ?? null;

              await supabase.from('payments').insert({
                invoice_id: invoice.id,
                amount: stripeInvoice.amount_paid ?? 0,
                stripe_payment_intent_id: paymentIntentId,
                status: 'succeeded',
                paid_at: new Date().toISOString(),
              });
            }
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;

        const statusMap: Record<string, string> = {
          active: 'active',
          past_due: 'past_due',
          canceled: 'cancelled',
          paused: 'paused',
          unpaid: 'past_due',
        };

        const mappedStatus = statusMap[subscription.status] ?? 'active';

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: mappedStatus,
            current_period_start: new Date(
              subscription.items.data[0]?.current_period_start
                ? subscription.items.data[0].current_period_start * 1000
                : Date.now(),
            ).toISOString(),
            current_period_end: new Date(
              subscription.items.data[0]?.current_period_end
                ? subscription.items.data[0].current_period_end * 1000
                : Date.now(),
            ).toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error updating subscription:', error.message);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;

        const { error } = await supabase
          .from('subscriptions')
          .update({
            status: 'cancelled',
            cancelled_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id);

        if (error) {
          console.error('Error cancelling subscription:', error.message);
        }
        break;
      }

      default:
        // Unhandled event type -- log and ignore
        console.log(`Unhandled webhook event type: ${event.type}`);
    }
  } catch (error) {
    console.error('Error processing webhook event:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
