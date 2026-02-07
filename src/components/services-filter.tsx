'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Globe,
  Code2,
  ShoppingCart,
  Cpu,
  GitBranch,
  Server,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import type { Service } from '@/types/database';

/** Extended service type that includes the joined provider relation. */
type ServiceWithProvider = Service & {
  providers: { business_name: string } | null;
};

interface ServicesFilterProps {
  services: ServiceWithProvider[];
  categories: string[];
}

const categoryIcons: Record<string, typeof Globe> = {
  'Web Development': Globe,
  'Custom Development': Cpu,
  'Backend Development': Server,
};

/** Maps a service slug to a presentational icon. */
function iconForSlug(slug: string) {
  if (slug.includes('personal') || slug.includes('website')) return Globe;
  if (slug.includes('business')) return Globe;
  if (slug.includes('ecommerce') || slug.includes('e-commerce')) return ShoppingCart;
  if (slug.includes('custom') || slug.includes('software')) return Cpu;
  if (slug.includes('open-source')) return GitBranch;
  if (slug.includes('api')) return Server;
  return Code2;
}

/** Assigns a Tailwind gradient pair per category for placeholder images. */
function gradientForCategory(category: string): string {
  switch (category) {
    case 'Web Development':
      return 'from-blue-500 to-cyan-400';
    case 'Custom Development':
      return 'from-purple-500 to-pink-400';
    case 'Backend Development':
      return 'from-emerald-500 to-teal-400';
    default:
      return 'from-gray-500 to-gray-400';
  }
}

export default function ServicesFilter({ services, categories }: ServicesFilterProps) {
  const [active, setActive] = useState('All');

  const filtered =
    active === 'All'
      ? services
      : services.filter((s) => s.category === active);

  return (
    <>
      {/* Category filter buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={active === 'All' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setActive('All')}
        >
          All
        </Button>
        {categories.map((cat) => {
          const Icon = categoryIcons[cat] ?? Code2;
          return (
            <Button
              key={cat}
              variant={active === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActive(cat)}
            >
              <Icon className="h-4 w-4" />
              {cat}
            </Button>
          );
        })}
      </div>

      {/* Services grid */}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((service) => {
          const Icon = iconForSlug(service.slug);
          const gradient = gradientForCategory(service.category);

          return (
            <Link
              key={service.id}
              href={`/services/${service.slug}`}
              className="group"
            >
              <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
                {/* Image placeholder */}
                <div
                  className={`flex h-44 items-center justify-center rounded-t-xl bg-gradient-to-br ${gradient}`}
                >
                  <Icon className="h-12 w-12 text-white/90" strokeWidth={1.5} />
                </div>

                <CardContent className="flex flex-1 flex-col gap-3 py-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                      {service.title}
                    </h3>
                    <Badge variant="secondary" className="shrink-0">
                      {service.category}
                    </Badge>
                  </div>

                  <p className="text-sm leading-relaxed text-gray-600">
                    {service.short_description ?? service.description}
                  </p>

                  {service.providers && (
                    <p className="mt-auto text-xs text-gray-400">
                      by {service.providers.business_name}
                    </p>
                  )}
                </CardContent>

                <CardFooter className="justify-between">
                  <span className="text-base font-bold text-gray-900">
                    {service.service_type === 'fixed' && service.base_price
                      ? `From ${formatCurrency(service.base_price)}`
                      : 'Get a Quote'}
                  </span>
                  <span className="text-sm font-medium text-blue-600 group-hover:underline">
                    View Details &rarr;
                  </span>
                </CardFooter>
              </Card>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="mt-12 text-center">
          <p className="text-gray-500">No services found in this category.</p>
          <Button
            variant="link"
            className="mt-2"
            onClick={() => setActive('All')}
          >
            View all services
          </Button>
        </div>
      )}
    </>
  );
}
