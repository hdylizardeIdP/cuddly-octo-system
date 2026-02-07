import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/stripe/client';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { service_id, price_id } = body;

    if (!service_id || !price_id) {
      return NextResponse.json(
        { error: 'service_id and price_id are required' },
        { status: 400 }
      );
    }

    // Verify the service exists
    const { data: service, error: serviceError } = await supabase
      .from('services')
      .select('*, provider:providers(id, user_id)')
      .eq('id', service_id)
      .single();

    if (serviceError || !service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      );
    }

    // Get the user's profile for customer creation
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single();

    // Get or create a Stripe customer for this user
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('id')
      .eq('client_id', user.id)
      .eq('service_id', service_id)
      .eq('status', 'active')
      .maybeSingle();

    if (existingSubscription) {
      return NextResponse.json(
        { error: 'You already have an active subscription to this service' },
        { status: 400 }
      );
    }

    // Search for existing Stripe customer by email
    let stripeCustomerId: string;
    const existingCustomers = await stripe.customers.list({
      email: user.email!,
      limit: 1,
    });

    if (existingCustomers.data.length > 0) {
      stripeCustomerId = existingCustomers.data[0].id;
    } else {
      const customer = await stripe.customers.create({
        email: user.email!,
        name: profile?.full_name ?? undefined,
        metadata: { supabase_user_id: user.id },
      });
      stripeCustomerId = customer.id;
    }

    // Create the Stripe subscription
    const subscription = await stripe.subscriptions.create({
      customer: stripeCustomerId,
      items: [{ price: price_id }],
      payment_behavior: 'default_incomplete',
      payment_settings: {
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        supabase_user_id: user.id,
        service_id,
      },
    });

    // Extract client_secret from the expanded invoice
    const latestInvoice = subscription.latest_invoice as
      | (typeof subscription.latest_invoice & {
          payment_intent?: { client_secret: string };
        })
      | null;

    const clientSecret =
      typeof latestInvoice === 'object' && latestInvoice !== null
        ? (latestInvoice as { payment_intent?: { client_secret?: string } }).payment_intent?.client_secret
        : null;

    // Create local subscription record
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + 1);

    const { error: insertError } = await supabase
      .from('subscriptions')
      .insert({
        client_id: user.id,
        provider_id: service.provider?.user_id ?? service.provider_id,
        service_id,
        stripe_subscription_id: subscription.id,
        stripe_price_id: price_id,
        status: 'active',
        amount: subscription.items.data[0]?.price?.unit_amount ?? 0,
        interval: subscription.items.data[0]?.price?.recurring?.interval === 'year' ? 'year' : 'month',
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
      });

    if (insertError) {
      console.error('Error creating local subscription record:', insertError.message);
    }

    return NextResponse.json({
      subscription_id: subscription.id,
      client_secret: clientSecret,
    });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
