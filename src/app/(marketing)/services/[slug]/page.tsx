import Link from 'next/link';
import {
  Check,
  Clock,
  ArrowRight,
  Star,
  MessageSquare,
  FileSearch,
  Paintbrush,
  Code2,
  Rocket,
  Headphones,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn, formatCurrency } from '@/lib/utils';
import type { Service, ServicePackage, Provider } from '@/types/database';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type ServiceDetail = Service & {
  service_packages: ServicePackage[];
  providers: Pick<Provider, 'business_name' | 'bio'> | null;
};

/* -------------------------------------------------------------------------- */
/*  Fallback data                                                             */
/* -------------------------------------------------------------------------- */

const FALLBACK_SERVICE: ServiceDetail = {
  id: 'fb-1',
  provider_id: 'provider-1',
  title: 'Personal Website',
  slug: 'personal-website',
  description:
    'A beautifully crafted personal website to showcase your portfolio, resume, and online presence. Built with modern web technologies and fully responsive across all devices. We handle everything from design to deployment so you can focus on what you do best.',
  short_description:
    'A modern, responsive personal website to showcase your portfolio and online presence.',
  category: 'Web Development',
  service_type: 'fixed',
  base_price: 49900,
  image_url: null,
  is_active: true,
  sort_order: 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  providers: {
    business_name: 'Chinstrap Tech',
    bio: 'We build modern, scalable software for startups and growing businesses.',
  },
  service_packages: [
    {
      id: 'pkg-1',
      service_id: 'fb-1',
      name: 'Starter',
      description: 'Perfect for a simple online presence.',
      price: 29900, // $299
      delivery_days: 7,
      features: [
        'Single-page design',
        'Mobile responsive',
        'Contact form',
        'Basic SEO setup',
        '1 round of revisions',
      ],
      is_popular: false,
      sort_order: 1,
    },
    {
      id: 'pkg-2',
      service_id: 'fb-1',
      name: 'Professional',
      description: 'The most popular choice for freelancers and creatives.',
      price: 49900, // $499
      delivery_days: 14,
      features: [
        'Up to 5 pages',
        'Mobile responsive',
        'Contact form',
        'Blog / portfolio section',
        'SEO optimization',
        'Analytics integration',
        '3 rounds of revisions',
      ],
      is_popular: true,
      sort_order: 2,
    },
    {
      id: 'pkg-3',
      service_id: 'fb-1',
      name: 'Premium',
      description: 'A fully custom experience with ongoing support.',
      price: 79900, // $799
      delivery_days: 21,
      features: [
        'Up to 10 pages',
        'Custom animations & interactions',
        'Mobile responsive',
        'Advanced contact forms',
        'Blog with CMS',
        'SEO optimization',
        'Analytics & performance monitoring',
        'Unlimited revisions',
        '30 days of post-launch support',
      ],
      is_popular: false,
      sort_order: 3,
    },
  ],
};

/* -------------------------------------------------------------------------- */
/*  "What's Included" & "Process" static content                              */
/* -------------------------------------------------------------------------- */

const WHATS_INCLUDED = [
  {
    icon: Paintbrush,
    title: 'Custom Design',
    description: 'Unique, brand-aligned designs — no cookie-cutter templates.',
  },
  {
    icon: Code2,
    title: 'Clean Code',
    description: 'Maintainable, well-documented code using modern best practices.',
  },
  {
    icon: Rocket,
    title: 'Performance Optimized',
    description: 'Fast load times with image optimization, caching, and lazy loading.',
  },
  {
    icon: Headphones,
    title: 'Ongoing Support',
    description: 'Bug fixes and questions answered even after your project launches.',
  },
];

const PROCESS_STEPS = [
  {
    icon: MessageSquare,
    step: '01',
    title: 'Discovery',
    description:
      'We learn about your goals, audience, and preferences through a detailed kickoff call.',
  },
  {
    icon: FileSearch,
    step: '02',
    title: 'Proposal & Planning',
    description:
      'You receive a clear project plan, timeline, and quote — no surprises.',
  },
  {
    icon: Paintbrush,
    step: '03',
    title: 'Design & Build',
    description:
      'We design and develop your project with regular check-ins for feedback.',
  },
  {
    icon: Rocket,
    step: '04',
    title: 'Launch & Support',
    description:
      'After thorough QA we deploy to production and provide post-launch support.',
  },
];

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const title = slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    title: `${title} | Chinstrap Tech`,
    description: `Learn more about our ${title} service and choose the package that fits your needs.`,
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;

  /* ---- Fetch from Supabase ---- */
  let service: ServiceDetail = FALLBACK_SERVICE;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('services')
      .select('*, service_packages(*), providers(business_name, bio)')
      .eq('slug', slug)
      .single();

    if (data) {
      service = data as ServiceDetail;
    }
  } catch {
    // Database not connected — use fallback
  }

  const packages = [...(service.service_packages ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const isCustom = service.service_type === 'custom';

  return (
    <>
      <Navbar user={null} />

      <main className="min-h-screen bg-gray-50">
        {/* ---------------------------------------------------------------- */}
        {/*  Hero                                                            */}
        {/* ---------------------------------------------------------------- */}
        <section className="bg-white border-b border-gray-200">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <Link
              href="/services"
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline"
            >
              &larr; All Services
            </Link>

            <div className="mt-6 max-w-3xl">
              <Badge className="mb-4">{service.category}</Badge>
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
                {service.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-gray-600">
                {service.description}
              </p>

              {service.providers && (
                <p className="mt-6 text-sm text-gray-500">
                  Delivered by{' '}
                  <span className="font-medium text-gray-700">
                    {service.providers.business_name}
                  </span>
                  {service.providers.bio && (
                    <span> &mdash; {service.providers.bio}</span>
                  )}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Packages / Quote CTA                                            */}
        {/* ---------------------------------------------------------------- */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          {isCustom ? (
            /* ---- Custom service: quote CTA ---- */
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold text-gray-900">
                Every project is unique
              </h2>
              <p className="mt-3 text-gray-600">
                Tell us about your requirements and we will put together a
                detailed proposal with a transparent quote — no obligation.
              </p>
              <Link href="/contact">
                <Button size="lg" className="mt-8">
                  Request a Quote
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ) : (
            /* ---- Fixed service: pricing cards ---- */
            <>
              <h2 className="text-center text-2xl font-bold text-gray-900">
                Choose Your Package
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-center text-gray-600">
                Select the tier that best matches your needs. All packages
                include our core quality guarantee.
              </p>

              <div className="mt-10 grid gap-8 md:grid-cols-3">
                {packages.map((pkg) => (
                  <Card
                    key={pkg.id}
                    className={cn(
                      'relative flex flex-col',
                      pkg.is_popular &&
                        'border-2 border-blue-600 shadow-lg ring-1 ring-blue-600/20',
                    )}
                  >
                    {pkg.is_popular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                        <Badge className="bg-blue-600 text-white hover:bg-blue-600">
                          <Star className="mr-1 h-3 w-3" />
                          Most Popular
                        </Badge>
                      </div>
                    )}

                    <CardHeader>
                      <CardTitle className="text-xl">{pkg.name}</CardTitle>
                      {pkg.description && (
                        <p className="mt-1 text-sm text-gray-500">
                          {pkg.description}
                        </p>
                      )}
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col">
                      <div className="mb-6">
                        <span className="text-4xl font-bold text-gray-900">
                          {formatCurrency(pkg.price)}
                        </span>
                      </div>

                      <div className="mb-4 flex items-center gap-1.5 text-sm text-gray-500">
                        <Clock className="h-4 w-4" />
                        <span>
                          Delivered in {pkg.delivery_days}{' '}
                          {pkg.delivery_days === 1 ? 'day' : 'days'}
                        </span>
                      </div>

                      <ul className="flex-1 space-y-3">
                        {pkg.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-2 text-sm text-gray-700"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-500" />
                            {feature}
                          </li>
                        ))}
                      </ul>

                      <Link href="/contact" className="mt-8 block">
                        <Button
                          className="w-full"
                          variant={pkg.is_popular ? 'default' : 'outline'}
                          size="lg"
                        >
                          Choose {pkg.name}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  What's Included                                                 */}
        {/* ---------------------------------------------------------------- */}
        <section className="bg-white border-y border-gray-200">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-gray-900">
              What&apos;s Included
            </h2>
            <p className="mt-2 max-w-2xl text-gray-600">
              Every engagement comes with our commitment to quality, no matter
              which package you choose.
            </p>

            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {WHATS_INCLUDED.map((item) => (
                <div key={item.title} className="flex flex-col gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-gray-900">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Process                                                         */}
        {/* ---------------------------------------------------------------- */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900">Our Process</h2>
          <p className="mt-2 max-w-2xl text-gray-600">
            A proven, transparent workflow that keeps you in the loop from day
            one.
          </p>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div key={step.step} className="relative flex flex-col gap-3">
                <span className="text-3xl font-extrabold text-blue-100">
                  {step.step}
                </span>
                <div className="flex items-center gap-2">
                  <step.icon className="h-5 w-5 text-blue-600" />
                  <h3 className="text-base font-semibold text-gray-900">
                    {step.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Bottom CTA                                                      */}
        {/* ---------------------------------------------------------------- */}
        <section className="bg-blue-600">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white">
              Ready to get started?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-blue-100">
              {isCustom
                ? 'Describe your project and receive a free, no-obligation quote within 24 hours.'
                : 'Pick a package above, or reach out and we will help you choose the right one.'}
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50"
                >
                  Contact Us
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/services">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:bg-white/10"
                >
                  Browse All Services
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
