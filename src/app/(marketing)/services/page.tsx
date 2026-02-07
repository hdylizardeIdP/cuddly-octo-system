import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import ServicesFilter from '@/components/services-filter';
import type { Service } from '@/types/database';

/* -------------------------------------------------------------------------- */
/*  Fallback data — used when the database is not yet connected               */
/* -------------------------------------------------------------------------- */

type ServiceWithProvider = Service & {
  providers: { business_name: string } | null;
};

const FALLBACK_SERVICES: ServiceWithProvider[] = [
  {
    id: 'fb-1',
    provider_id: 'provider-1',
    title: 'Personal Website',
    slug: 'personal-website',
    description:
      'A beautifully crafted personal website to showcase your portfolio, resume, and online presence. Built with modern web technologies and fully responsive across all devices.',
    short_description:
      'A modern, responsive personal website to showcase your portfolio and online presence.',
    category: 'Web Development',
    service_type: 'fixed',
    base_price: 49900, // $499 in cents
    image_url: null,
    is_active: true,
    sort_order: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    providers: { business_name: 'Chinstrap Tech' },
  },
  {
    id: 'fb-2',
    provider_id: 'provider-1',
    title: 'Business Website',
    slug: 'business-website',
    description:
      'Professional business website with lead generation forms, SEO optimization, analytics integration, and a content management system so you can update content yourself.',
    short_description:
      'Professional business website with SEO, analytics, and a CMS for easy updates.',
    category: 'Web Development',
    service_type: 'fixed',
    base_price: 149900, // $1,499
    image_url: null,
    is_active: true,
    sort_order: 2,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    providers: { business_name: 'Chinstrap Tech' },
  },
  {
    id: 'fb-3',
    provider_id: 'provider-1',
    title: 'E-Commerce Store',
    slug: 'e-commerce-store',
    description:
      'Full-featured e-commerce storefront with product catalog, shopping cart, secure checkout, inventory management, and order tracking.',
    short_description:
      'Complete e-commerce solution with product management, payments, and order tracking.',
    category: 'Web Development',
    service_type: 'fixed',
    base_price: 299900, // $2,999
    image_url: null,
    is_active: true,
    sort_order: 3,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    providers: { business_name: 'Chinstrap Tech' },
  },
  {
    id: 'fb-4',
    provider_id: 'provider-1',
    title: 'Custom Software',
    slug: 'custom-software',
    description:
      'Tailor-made software solutions designed from the ground up to meet your unique business requirements — from internal tools to customer-facing platforms.',
    short_description:
      'Bespoke software built from scratch to solve your unique business challenges.',
    category: 'Custom Development',
    service_type: 'custom',
    base_price: null,
    image_url: null,
    is_active: true,
    sort_order: 4,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    providers: { business_name: 'Chinstrap Tech' },
  },
  {
    id: 'fb-5',
    provider_id: 'provider-1',
    title: 'Open Source Customization',
    slug: 'open-source-customization',
    description:
      'Expert customization, theming, and extension of open-source platforms like WordPress, Strapi, Supabase, and more — tailored to your workflow.',
    short_description:
      'Customize and extend open-source platforms to perfectly fit your workflow.',
    category: 'Custom Development',
    service_type: 'custom',
    base_price: null,
    image_url: null,
    is_active: true,
    sort_order: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    providers: { business_name: 'Chinstrap Tech' },
  },
  {
    id: 'fb-6',
    provider_id: 'provider-1',
    title: 'API Development',
    slug: 'api-development',
    description:
      'Scalable, well-documented REST and GraphQL APIs built with security and performance in mind. Includes authentication, rate limiting, and monitoring.',
    short_description:
      'Scalable REST & GraphQL APIs with authentication, rate limiting, and docs.',
    category: 'Backend Development',
    service_type: 'custom',
    base_price: null,
    image_url: null,
    is_active: true,
    sort_order: 6,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    providers: { business_name: 'Chinstrap Tech' },
  },
];

const ALL_CATEGORIES = ['Web Development', 'Custom Development', 'Backend Development'];

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export const metadata = {
  title: 'Services | Chinstrap Tech',
  description:
    'Browse our catalog of web development, custom software, and backend development services.',
};

export default async function ServicesPage() {
  /* ---- Fetch from Supabase (gracefully fall back) ---- */
  let services: ServiceWithProvider[] = FALLBACK_SERVICES;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('services')
      .select('*, providers(business_name)')
      .eq('is_active', true)
      .order('sort_order');

    if (data && data.length > 0) {
      services = data as ServiceWithProvider[];
    }
  } catch {
    // Database not connected — use fallback data
  }

  /* ---- Derive unique categories from the data ---- */
  const categories =
    services === FALLBACK_SERVICES
      ? ALL_CATEGORIES
      : Array.from(new Set(services.map((s) => s.category)));

  return (
    <>
      <Navbar user={null} />

      <main className="min-h-screen bg-gray-50">
        {/* Hero */}
        <section className="bg-white border-b border-gray-200">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
              Our Services
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gray-600">
              From sleek personal websites to enterprise-grade custom software —
              explore our full range of development services and find the right
              fit for your project.
            </p>
          </div>
        </section>

        {/* Catalog */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <ServicesFilter services={services} categories={categories} />
        </section>
      </main>

      <Footer />
    </>
  );
}
