import Link from 'next/link';
import {
  FolderKanban,
  FileText,
  DollarSign,
  MessageSquare,
  ArrowRight,
  Plus,
  Search,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { ProjectStatus, InvoiceStatus } from '@/types/database';

const projectStatusVariant: Record<ProjectStatus, 'warning' | 'default' | 'secondary' | 'success' | 'danger'> = {
  pending: 'warning',
  in_progress: 'default',
  review: 'secondary',
  completed: 'success',
  cancelled: 'danger',
};

const projectStatusLabel: Record<ProjectStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  review: 'In Review',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const invoiceStatusVariant: Record<InvoiceStatus, 'secondary' | 'default' | 'success' | 'danger'> = {
  draft: 'secondary',
  sent: 'default',
  paid: 'success',
  overdue: 'danger',
  cancelled: 'secondary',
};

const invoiceStatusLabel: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single();

  // Fetch stats with fallback to 0
  const { count: activeProjectsCount } = await supabase
    .from('projects')
    .select('*', { count: 'exact', head: true })
    .eq('client_id', user!.id)
    .in('status', ['pending', 'in_progress', 'review']);

  const { count: pendingInvoicesCount } = await supabase
    .from('invoices')
    .select('*', { count: 'exact', head: true })
    .eq('client_id', user!.id)
    .in('status', ['sent', 'overdue']);

  const { data: paidInvoices } = await supabase
    .from('invoices')
    .select('total')
    .eq('client_id', user!.id)
    .eq('status', 'paid');

  const totalSpent = paidInvoices?.reduce((sum, inv) => sum + inv.total, 0) ?? 0;

  const { count: openRequestsCount } = await supabase
    .from('quote_requests')
    .select('*', { count: 'exact', head: true })
    .eq('client_id', user!.id)
    .in('status', ['pending', 'quoted']);

  // Fetch recent projects
  const { data: recentProjects } = await supabase
    .from('projects')
    .select('*')
    .eq('client_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(5);

  // Fetch recent invoices
  const { data: recentInvoices } = await supabase
    .from('invoices')
    .select('*')
    .eq('client_id', user!.id)
    .order('created_at', { ascending: false })
    .limit(5);

  const stats = [
    {
      title: 'Active Projects',
      value: activeProjectsCount ?? 0,
      icon: FolderKanban,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Pending Invoices',
      value: pendingInvoicesCount ?? 0,
      icon: FileText,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
    },
    {
      title: 'Total Spent',
      value: formatCurrency(totalSpent),
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      title: 'Open Requests',
      value: openRequestsCount ?? 0,
      icon: MessageSquare,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ];

  const displayName = profile?.full_name || user!.email || 'there';

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {displayName}
        </h1>
        <p className="mt-1 text-gray-500">
          Here is an overview of your account activity.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 py-5">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard/projects?new=true">
          <Button>
            <Plus className="h-4 w-4" />
            Request a Quote
          </Button>
        </Link>
        <Link href="/services">
          <Button variant="outline">
            <Search className="h-4 w-4" />
            Browse Services
          </Button>
        </Link>
        <Link href="/dashboard/projects">
          <Button variant="outline">
            <FolderKanban className="h-4 w-4" />
            View All Projects
          </Button>
        </Link>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Projects</CardTitle>
          <Link
            href="/dashboard/projects"
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {recentProjects && recentProjects.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-3 font-medium text-gray-500">Project</th>
                    <th className="pb-3 font-medium text-gray-500">Status</th>
                    <th className="pb-3 font-medium text-gray-500">Amount</th>
                    <th className="pb-3 font-medium text-gray-500">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentProjects.map((project) => (
                    <tr key={project.id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900">
                        {project.title}
                      </td>
                      <td className="py-3">
                        <Badge variant={projectStatusVariant[project.status as ProjectStatus]}>
                          {projectStatusLabel[project.status as ProjectStatus]}
                        </Badge>
                      </td>
                      <td className="py-3 text-gray-700">
                        {formatCurrency(project.total_amount)}
                      </td>
                      <td className="py-3 text-gray-500">
                        {formatDate(project.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FolderKanban className="h-12 w-12 text-gray-300" />
              <p className="mt-3 text-sm font-medium text-gray-900">No projects yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Get started by browsing services or requesting a quote.
              </p>
              <Link href="/services" className="mt-4">
                <Button size="sm">Browse Services</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Invoices */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Invoices</CardTitle>
          <Link
            href="/dashboard/invoices"
            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </CardHeader>
        <CardContent>
          {recentInvoices && recentInvoices.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="pb-3 font-medium text-gray-500">Invoice #</th>
                    <th className="pb-3 font-medium text-gray-500">Status</th>
                    <th className="pb-3 font-medium text-gray-500">Amount</th>
                    <th className="pb-3 font-medium text-gray-500">Due Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900">
                        {invoice.invoice_number}
                      </td>
                      <td className="py-3">
                        <Badge variant={invoiceStatusVariant[invoice.status as InvoiceStatus]}>
                          {invoiceStatusLabel[invoice.status as InvoiceStatus]}
                        </Badge>
                      </td>
                      <td className="py-3 text-gray-700">
                        {formatCurrency(invoice.total)}
                      </td>
                      <td className="py-3 text-gray-500">
                        {formatDate(invoice.due_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-gray-300" />
              <p className="mt-3 text-sm font-medium text-gray-900">No invoices yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Invoices will appear here once a project is started.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
