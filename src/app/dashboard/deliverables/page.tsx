import Link from 'next/link';
import {
  Package,
  FileIcon,
  FileImage,
  FileVideo,
  FileCode,
  FileArchive,
  Download,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

function getFileIcon(fileType: string) {
  if (fileType.startsWith('image/')) return FileImage;
  if (fileType.startsWith('video/')) return FileVideo;
  if (
    fileType.includes('zip') ||
    fileType.includes('tar') ||
    fileType.includes('rar') ||
    fileType.includes('7z')
  )
    return FileArchive;
  if (
    fileType.includes('javascript') ||
    fileType.includes('typescript') ||
    fileType.includes('json') ||
    fileType.includes('html') ||
    fileType.includes('css') ||
    fileType.includes('xml')
  )
    return FileCode;
  return FileIcon;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export default async function DeliverablesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // First get user's project IDs
  const { data: projects } = await supabase
    .from('projects')
    .select('id, title')
    .eq('client_id', user!.id);

  const projectIds = projects?.map((p) => p.id) ?? [];
  const projectMap = new Map(projects?.map((p) => [p.id, p.title]) ?? []);

  // Then fetch deliverables for those projects
  let deliverables: Array<{
    id: string;
    project_id: string;
    title: string;
    description: string | null;
    file_url: string;
    file_name: string;
    file_size: number;
    file_type: string;
    uploaded_at: string;
  }> = [];

  if (projectIds.length > 0) {
    const { data } = await supabase
      .from('deliverables')
      .select('*')
      .in('project_id', projectIds)
      .order('uploaded_at', { ascending: false });

    deliverables = data ?? [];
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Deliverables</h1>
        <p className="mt-1 text-gray-500">
          Access and download files delivered for your projects.
        </p>
      </div>

      {/* Deliverables Grid */}
      {deliverables.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deliverables.map((deliverable) => {
            const IconComponent = getFileIcon(deliverable.file_type);
            const projectTitle = projectMap.get(deliverable.project_id) ?? 'Unknown Project';

            return (
              <Card key={deliverable.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col gap-4 py-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50">
                      <IconComponent className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-medium text-gray-900">
                        {deliverable.title}
                      </h3>
                      <p className="truncate text-xs text-gray-500">
                        {projectTitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatFileSize(deliverable.file_size)}</span>
                    <span>{formatDate(deliverable.uploaded_at)}</span>
                  </div>

                  <a
                    href={deliverable.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto"
                  >
                    <Button variant="outline" size="sm" className="w-full">
                      <Download className="h-4 w-4" />
                      Download
                    </Button>
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <Package className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                No deliverables yet
              </h3>
              <p className="mt-2 max-w-sm text-sm text-gray-500">
                Deliverable files will appear here once your service provider
                uploads them to your projects.
              </p>
              <Link href="/dashboard/projects" className="mt-6">
                <Button variant="outline">View Projects</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
