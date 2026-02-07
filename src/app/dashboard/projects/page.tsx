import Link from 'next/link';
import {
  FolderKanban,
  Eye,
  Search,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { ProjectStatus } from '@/types/database';

const statusVariant: Record<ProjectStatus, 'warning' | 'default' | 'secondary' | 'success' | 'danger'> = {
  pending: 'warning',
  in_progress: 'default',
  review: 'secondary',
  completed: 'success',
  cancelled: 'danger',
};

const statusLabel: Record<ProjectStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  review: 'In Review',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: projects } = await supabase
    .from('projects')
    .select(`
      *,
      provider:profiles!projects_provider_id_fkey(full_name, email)
    `)
    .eq('client_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="mt-1 text-gray-500">
            Manage and track all your projects in one place.
          </p>
        </div>
        <Link href="/services">
          <Button>
            <Search className="h-4 w-4" />
            Browse Services
          </Button>
        </Link>
      </div>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Projects</CardTitle>
        </CardHeader>
        <CardContent>
          {projects && projects.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="pb-3 pr-4 font-medium text-gray-500">Project Name</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Status</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Provider</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Amount</th>
                    <th className="pb-3 pr-4 font-medium text-gray-500">Start Date</th>
                    <th className="pb-3 font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {projects.map((project) => {
                    const provider = project.provider as { full_name: string | null; email: string } | null;
                    return (
                      <tr key={project.id} className="hover:bg-gray-50">
                        <td className="py-4 pr-4">
                          <div className="font-medium text-gray-900">{project.title}</div>
                          {project.description && (
                            <p className="mt-0.5 max-w-xs truncate text-xs text-gray-500">
                              {project.description}
                            </p>
                          )}
                        </td>
                        <td className="py-4 pr-4">
                          <Badge variant={statusVariant[project.status as ProjectStatus]}>
                            {statusLabel[project.status as ProjectStatus]}
                          </Badge>
                        </td>
                        <td className="py-4 pr-4 text-gray-700">
                          {provider?.full_name || provider?.email || 'Unassigned'}
                        </td>
                        <td className="py-4 pr-4 text-gray-700">
                          {formatCurrency(project.total_amount)}
                        </td>
                        <td className="py-4 pr-4 text-gray-500">
                          {project.started_at
                            ? formatDate(project.started_at)
                            : formatDate(project.created_at)}
                        </td>
                        <td className="py-4">
                          <Link href={`/dashboard/projects/${project.id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                              View
                            </Button>
                          </Link>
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
                <FolderKanban className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">No projects yet</h3>
              <p className="mt-2 max-w-sm text-sm text-gray-500">
                You do not have any projects yet. Browse our services to find the
                right solution for your needs and get started.
              </p>
              <Link href="/services" className="mt-6">
                <Button>
                  <Search className="h-4 w-4" />
                  Browse Services
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
