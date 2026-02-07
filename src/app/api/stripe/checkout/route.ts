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
    const { invoice_id, package_id, service_id } = body;

    if (!invoice_id && !package_id) {
      return NextResponse.json(
        { error: 'Either invoice_id or package_id is required' },
        { status: 400 }
      );
    }

    let lineItems: { price_data: { currency: string; product_data: { name: string; description?: string }; unit_amount: number }; quantity: number }[];
    let metadata: Record<string, string> = { user_id: user.id };

    if (invoice_id) {
      // Look up the invoice
      const { data: invoice, error: invoiceError } = await supabase
        .from('invoices')
        .select('*, items:invoice_items(*)')
        .eq('id', invoice_id)
        .single();

      if (invoiceError || !invoice) {
        return NextResponse.json(
          { error: 'Invoice not found' },
          { status: 404 }
        );
      }

      if (invoice.client_id !== user.id) {
        return NextResponse.json(
          { error: 'You do not have access to this invoice' },
          { status: 403 }
        );
      }

      if (invoice.status === 'paid') {
        return NextResponse.json(
          { error: 'Invoice is already paid' },
          { status: 400 }
        );
      }

      lineItems = [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Invoice ${invoice.invoice_number}`,
              description: invoice.notes ?? undefined,
            },
            unit_amount: invoice.total,
          },
          quantity: 1,
        },
      ];

      metadata.invoice_id = invoice_id;
      metadata.type = 'invoice';
    } else {
      // Look up the service package
      const { data: pkg, error: packageError } = await supabase
        .from('service_packages')
        .select('*, service:services(id, title, provider_id)')
        .eq('id', package_id)
        .single();

      if (packageError || !pkg) {
        return NextResponse.json(
          { error: 'Package not found' },
          { status: 404 }
        );
      }

      lineItems = [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: pkg.name,
              description: pkg.description ?? undefined,
            },
            unit_amount: pkg.price,
          },
          quantity: 1,
        },
      ];

      metadata.package_id = package_id;
      metadata.type = 'package';
      if (service_id) {
        metadata.service_id = service_id;
      }
      if (pkg.service?.provider_id) {
        metadata.provider_id = pkg.service.provider_id;
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      line_items: lineItems,
      metadata,
      success_url: `${request.nextUrl.origin}/dashboard/projects?payment=success`,
      cancel_url: `${request.nextUrl.origin}/dashboard/invoices?payment=cancelled`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
