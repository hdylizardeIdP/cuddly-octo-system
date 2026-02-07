import Link from 'next/link';
import { FolderKanban, Eye } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { ProjectStatus } from '@/types/database';

const statusBadgeVariant = (status: ProjectStatus) => {
  switch (status) {
    case 'completed':
      return 'success' as const;
    case 'in_progress':
      return 'default' as const;
    case 'review':
      return 'warning' as const;
    case 'pending':
      return 'secondary' as const;
    case 'cancelled':
      return 'danger' as const;
    default:
      return 'secondary' as const;
  }
};

const statusLabel = (status: ProjectStatus) => {
  switch (status) {
    case 'in_progress':
      return 'In Progress';
    case 'review':
      return 'In Review';
    default:
      return status.charAt(0).toUpperCase() + status.slice(1);
  }
};

interface ProjectWithRelations {
  id: string;
  title: string;
  status: ProjectStatus;
  total_amount: number;
  created_at: string;
  client: { full_name: string | null; email: string } | null;
  provider: { full_name: string | null; email: string } | null;
}

export default async function AdminProjectsPage() {
  const supabase = await createClient();

  const { data: projectsData } = await supabase
    .from('projects')
    .select(
      `
      id,
      title,
      status,
      total_amount,
      created_at,
      client:profiles!projects_client_id_fkey(full_name, email),
      provider:profiles!projects_provider_id_fkey(full_name, email)
    `
    )
    .order('created_at', { ascending: false });

  const projects: ProjectWithRelations[] = (projectsData as unknown as ProjectWithRelations[]) ?? [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor and manage all marketplace projects
        </p>
      </div>

      {/* Projects table */}
      <Card>
        <CardHeader>
          <CardTitle>All Projects ({projects.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <FolderKanban className="h-6 w-6 text-gray-400" />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-900">
                No projects found
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Projects will appear here once clients and providers start
                collaborating.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Title
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Client
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Provider
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Status
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Amount
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Created
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {projects.map((project) => (
                    <tr
                      key={project.id}
                      className="transition-colors hover:bg-gray-50/50"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-medium text-gray-900">
                          {project.title}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {project.client?.full_name || project.client?.email || 'N/A'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {project.provider?.full_name ||
                          project.provider?.email ||
                          'N/A'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant={statusBadgeVariant(project.status)}>
                          {statusLabel(project.status)}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {formatCurrency(project.total_amount)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-500">
                        {formatDate(project.created_at)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Link href={`/admin/projects/${project.id}`}>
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
