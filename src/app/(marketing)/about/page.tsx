import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  DollarSign,
  HeadphonesIcon,
  Code2,
  Database,
  Cloud,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';

const values = [
  {
    icon: ShieldCheck,
    title: 'Quality Code',
    description:
      'Every line of code is written with maintainability, performance, and security in mind. We follow industry best practices and never cut corners.',
  },
  {
    icon: Users,
    title: 'Client-First',
    description:
      'Your success is our priority. We listen carefully, communicate openly, and build exactly what your business needs to thrive.',
  },
  {
    icon: DollarSign,
    title: 'Transparent Pricing',
    description:
      'No hidden fees or surprise invoices. You know exactly what you are paying for, with clear scope definitions and upfront pricing.',
  },
  {
    icon: HeadphonesIcon,
    title: 'Ongoing Support',
    description:
      'Our relationship does not end at delivery. We provide continued support, maintenance, and guidance to keep your systems running smoothly.',
  },
];

const techStack = [
  {
    icon: Code2,
    category: 'Frontend',
    technologies: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Vue.js'],
  },
  {
    icon: Database,
    category: 'Backend & Data',
    technologies: ['Node.js', 'Python', 'PostgreSQL', 'Supabase', 'Redis'],
  },
  {
    icon: Cloud,
    category: 'Cloud & DevOps',
    technologies: ['Vercel', 'AWS', 'Docker', 'GitHub Actions', 'Cloudflare'],
  },
  {
    icon: Layers,
    category: 'Tools & Platforms',
    technologies: ['Stripe', 'Auth0', 'Resend', 'Sentry', 'Figma'],
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={null} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-blue-600 to-indigo-600 px-4 py-20 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              About Chinstrap Tech
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-blue-100">
              A modern software studio dedicated to building exceptional digital
              products for businesses of all sizes.
            </p>
          </div>
        </section>

        {/* Story Section */}
        <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900">
              Our Story
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-gray-600">
              <p>
                Chinstrap Tech was founded with a simple belief: businesses
                deserve software that is well-crafted, reliable, and built to
                scale. Too often, companies are stuck with bloated solutions that
                do not fit their needs or freelancers who disappear after
                delivery.
              </p>
              <p>
                We set out to change that. As a focused software studio, we
                combine the agility of a small team with the standards of a
                top-tier engineering organization. Every project gets dedicated
                attention, clear communication, and code that is built to last.
              </p>
              <p>
                Whether you need a sleek landing page, a complex web application,
                or a custom API integration, we approach every engagement with
                the same level of care and professionalism. Our clients range
                from startups launching their first product to established
                businesses modernizing their tech stack.
              </p>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="bg-gray-50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Our Values & Approach
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                The principles that guide every project we take on.
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value) => (
                <Card
                  key={value.title}
                  className="text-center transition-shadow hover:shadow-md"
                >
                  <CardContent className="pt-6">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
                      <value.icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {value.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack Section */}
        <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Our Tech Stack
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                We work with modern, battle-tested technologies to deliver
                robust and scalable solutions.
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {techStack.map((stack) => (
                <Card key={stack.category}>
                  <CardContent className="pt-6">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                        <stack.icon className="h-5 w-5 text-indigo-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">
                        {stack.category}
                      </h3>
                    </div>
                    <ul className="space-y-2">
                      {stack.technologies.map((tech) => (
                        <li
                          key={tech}
                          className="text-sm text-gray-600"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-br from-blue-600 to-indigo-600 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Let&apos;s Build Something Great Together
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">
              Have a project in mind? We would love to hear about it. Reach out
              and let&apos;s start a conversation.
            </p>
            <div className="mt-10">
              <Link href="/contact">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50"
                >
                  Get in Touch
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
