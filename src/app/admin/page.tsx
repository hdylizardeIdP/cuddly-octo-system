import Link from 'next/link';
import { Users, FolderKanban, DollarSign, FileQuestion, Briefcase, CreditCard, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  // Fetch stats with graceful fallbacks
  const [usersResult, projectsResult, invoicesResult, quotesResult] =
    await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase
        .from('projects')
        .select('*', { count: 'exact', head: true })
        .in('status', ['pending', 'in_progress', 'review']),
      supabase
        .from('invoices')
        .select('total')
        .eq('status', 'paid')
        .gte(
          'paid_at',
          new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()
        ),
      supabase
        .from('quote_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
    ]);

  const totalUsers = usersResult.count ?? 0;
  const activeProjects = projectsResult.count ?? 0;
  const revenueMTD = invoicesResult.data
    ? invoicesResult.data.reduce((sum, inv) => sum + (inv.total ?? 0), 0)
    : 0;
  const pendingQuotes = quotesResult.count ?? 0;

  const stats = [
    {
      title: 'Total Users',
      value: totalUsers.toLocaleString(),
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Active Projects',
      value: activeProjects.toLocaleString(),
      icon: FolderKanban,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Revenue (MTD)',
      value: formatCurrency(revenueMTD),
      icon: DollarSign,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
    {
      title: 'Pending Quotes',
      value: pendingQuotes.toLocaleString(),
      icon: FileQuestion,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
  ];

  const quickLinks = [
    {
      title: 'Manage Users',
      description: 'View and manage all user accounts and roles',
      href: '/admin/users',
      icon: Users,
    },
    {
      title: 'Manage Services',
      description: 'Add, edit, and organize service listings',
      href: '/admin/services',
      icon: Briefcase,
    },
    {
      title: 'Manage Projects',
      description: 'Monitor all ongoing and completed projects',
      href: '/admin/projects',
      icon: FolderKanban,
    },
    {
      title: 'Manage Invoices',
      description: 'Track invoices, payments, and billing',
      href: '/admin/invoices',
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of your Chinstrap Tech marketplace
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardContent className="flex items-center gap-4 py-5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${stat.bg}`}
              >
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

      {/* Recent activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <FolderKanban className="h-6 w-6 text-gray-400" />
            </div>
            <p className="mt-3 text-sm font-medium text-gray-900">
              No recent activity
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Activity from users, projects, and invoices will appear here.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Quick links */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Quick Links</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((link) => (
            <Link key={link.href} href={link.href} className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <CardContent className="flex flex-col gap-3 py-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                    <link.icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                      {link.title}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">
                      {link.description}
                    </p>
                  </div>
                  <div className="flex items-center text-xs font-medium text-blue-600 opacity-0 transition-opacity group-hover:opacity-100">
                    Go to page
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
