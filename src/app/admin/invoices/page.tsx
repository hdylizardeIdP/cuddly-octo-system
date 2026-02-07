import Link from 'next/link';
import { CreditCard, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { InvoiceStatus, InvoiceType } from '@/types/database';

const statusBadgeVariant = (status: InvoiceStatus) => {
  switch (status) {
    case 'paid':
      return 'success' as const;
    case 'sent':
      return 'default' as const;
    case 'draft':
      return 'secondary' as const;
    case 'overdue':
      return 'danger' as const;
    case 'cancelled':
      return 'warning' as const;
    default:
      return 'secondary' as const;
  }
};

const typeLabel = (type: InvoiceType) => {
  switch (type) {
    case 'one_time':
      return 'One-time';
    case 'recurring':
      return 'Recurring';
    case 'milestone':
      return 'Milestone';
    default:
      return type;
  }
};

interface InvoiceWithClient {
  id: string;
  invoice_number: string;
  total: number;
  status: InvoiceStatus;
  type: InvoiceType;
  due_date: string;
  created_at: string;
  client: { full_name: string | null; email: string } | null;
}

export default async function AdminInvoicesPage() {
  const supabase = await createClient();

  const { data: invoicesData } = await supabase
    .from('invoices')
    .select(
      `
      id,
      invoice_number,
      total,
      status,
      type,
      due_date,
      created_at,
      client:profiles!invoices_client_id_fkey(full_name, email)
    `
    )
    .order('created_at', { ascending: false });

  const invoices: InvoiceWithClient[] = (invoicesData as unknown as InvoiceWithClient[]) ?? [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
        <p className="mt-1 text-sm text-gray-500">
          Track all invoices and payment status
        </p>
      </div>

      {/* Invoices table */}
      <Card>
        <CardHeader>
          <CardTitle>All Invoices ({invoices.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <CreditCard className="h-6 w-6 text-gray-400" />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-900">
                No invoices found
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Invoices will appear here once projects generate billing.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Invoice #
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Client
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Amount
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Status
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Type
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Due Date
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice.id}
                      className="transition-colors hover:bg-gray-50/50"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-mono text-sm font-medium text-gray-900">
                          {invoice.invoice_number}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {invoice.client?.full_name || invoice.client?.email || 'N/A'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900">
                        {formatCurrency(invoice.total)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant={statusBadgeVariant(invoice.status)}>
                          {invoice.status.charAt(0).toUpperCase() +
                            invoice.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {typeLabel(invoice.type)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                        {formatDate(invoice.due_date)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Link href={`/admin/invoices/${invoice.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
