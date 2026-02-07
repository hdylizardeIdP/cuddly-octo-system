import Link from 'next/link';
import { Briefcase, Plus, Eye, ToggleLeft, ToggleRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/server';
import { formatCurrency } from '@/lib/utils';
import type { Service } from '@/types/database';

export default async function AdminServicesPage() {
  const supabase = await createClient();

  const { data: servicesData } = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true });

  const services: Service[] = servicesData ?? [];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all service listings across the marketplace
          </p>
        </div>
        <Link href="/admin/services/new">
          <Button>
            <Plus className="h-4 w-4" />
            Add Service
          </Button>
        </Link>
      </div>

      {/* Services table */}
      <Card>
        <CardHeader>
          <CardTitle>All Services ({services.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {services.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <Briefcase className="h-6 w-6 text-gray-400" />
              </div>
              <p className="mt-3 text-sm font-medium text-gray-900">
                No services found
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Get started by adding your first service listing.
              </p>
              <Link href="/admin/services/new" className="mt-4">
                <Button size="sm">
                  <Plus className="h-4 w-4" />
                  Add Service
                </Button>
              </Link>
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
                      Category
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Type
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Price
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Status
                    </th>
                    <th className="whitespace-nowrap px-6 py-3 font-medium text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {services.map((service) => (
                    <tr
                      key={service.id}
                      className="transition-colors hover:bg-gray-50/50"
                    >
                      <td className="whitespace-nowrap px-6 py-4">
                        <span className="font-medium text-gray-900">
                          {service.title}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {service.category}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant="secondary">
                          {service.service_type === 'fixed' ? 'Fixed Price' : 'Custom Quote'}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-gray-600">
                        {service.base_price
                          ? formatCurrency(service.base_price)
                          : 'Custom'}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <Badge variant={service.is_active ? 'success' : 'warning'}>
                          {service.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <div className="flex items-center gap-1">
                          <Link href={`/admin/services/${service.id}/edit`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                              Edit
                            </Button>
                          </Link>
                          <Button variant="ghost" size="sm">
                            {service.is_active ? (
                              <ToggleRight className="h-4 w-4 text-green-600" />
                            ) : (
                              <ToggleLeft className="h-4 w-4 text-gray-400" />
                            )}
                            {service.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                        </div>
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
