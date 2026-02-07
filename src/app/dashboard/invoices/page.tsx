import Link from 'next/link';
import {
  FileText,
  Eye,
  CreditCard,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { InvoiceStatus, InvoiceType } from '@/types/database';

const statusVariant: Record<InvoiceStatus, 'secondary' | 'default' | 'success' | 'danger'> = {
  draft: 'secondary',
  sent: 'default',
  paid: 'success',
  overdue: 'danger',
  cancelled: 'secondary',
};

const statusLabel: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
};

const typeLabel: Record<InvoiceType, string> = {
  one_time: 'One-time',
  recurring: 'Recurring',
  milestone: 'Milestone',
};

export default async function InvoicesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: invoices } = await supabase
    .from('invoices')
    .select('*')
    .eq('client_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
        <p className="mt-1 text-gray-500">
          View and manage your invoices and payments.
        </p>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {invoices && invoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="pb-3 pr-4 font-medium text-gray-500">Invoice #</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Date</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Amount</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Status</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Type</th>
                    <th className="pb-3 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoices.map((invoice) => {
                    const isPendingPayment =
                      invoice.status === 'sent' || invoice.status === 'overdue';

                    return (
                      <tr key={invoice.id} className="hover:bg-gray-50">
                        <td className="py-4 pr-4 font-medium text-gray-900">
                          {invoice.invoice_number}
                        </td>
                        <td className="py-4 pr-4 text-gray-500">
                          {formatDate(invoice.created_at)}
                        </td>
                        <td className="py-4 pr-4 font-medium text-gray-900">
                          {formatCurrency(invoice.total)}
                        </td>
                        <td className="py-4 pr-4">
                          <Badge variant={statusVariant[invoice.status as InvoiceStatus]}>
                            {statusLabel[invoice.status as InvoiceStatus]}
                          </Badge>
                        </td>
                        <td className="py-4 pr-4 text-gray-500">
                          {typeLabel[invoice.type as InvoiceType]}
                        </td>
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <Link href={`/dashboard/invoices/${invoice.id}`}>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                                View
                              </Button>
                            </Link>
                            {isPendingPayment && (
                              <Link href={`/dashboard/invoices/${invoice.id}/pay`}>
                                <Button size="sm">
                                  <CreditCard className="h-4 w-4" />
                                  Pay
                                </Button>
                              </Link>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">No invoices yet</h3>
              <p className="mt-2 max-w-sm text-sm text-gray-500">
                Invoices will appear here once you start a project. Browse our
                services to get started.
              </p>
              <Link href="/services" className="mt-6">
                <Button variant="outline">Browse Services</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
