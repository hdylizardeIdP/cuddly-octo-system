import Link from 'next/link';
import {
  Globe,
  Code2,
  ShoppingCart,
  Server,
  GitFork,
  Smartphone,
  Search,
  MessageSquare,
  Rocket,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import AIAssistantWrapper from '@/components/ai-assistant-wrapper';

const services = [
  {
    icon: Globe,
    title: 'Web Development',
    description:
      'Modern, responsive websites and web applications built with the latest frameworks and best practices.',
  },
  {
    icon: Code2,
    title: 'Custom Software',
    description:
      'Tailored software solutions designed to solve your unique business challenges and streamline operations.',
  },
  {
    icon: ShoppingCart,
    title: 'E-Commerce',
    description:
      'Full-featured online stores with secure payment processing, inventory management, and analytics.',
  },
  {
    icon: Server,
    title: 'API Development',
    description:
      'Robust, scalable APIs that connect your systems and power your applications with reliable data.',
  },
  {
    icon: GitFork,
    title: 'Open Source Customization',
    description:
      'Expert customization and integration of open-source tools to fit your specific workflow and needs.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Apps',
    description:
      'Cross-platform mobile applications that deliver native performance and an exceptional user experience.',
  },
];

const steps = [
  {
    number: 1,
    icon: Search,
    title: 'Browse & Choose',
    description:
      'Explore our service catalog and find the solution that matches your needs and budget.',
  },
  {
    number: 2,
    icon: MessageSquare,
    title: 'Discuss & Plan',
    description:
      'Work directly with our team to define requirements, timelines, and deliverables for your project.',
  },
  {
    number: 3,
    icon: Rocket,
    title: 'Build & Deliver',
    description:
      'We build your solution with regular updates and deliver a polished, production-ready product.',
  },
];

const pricingTiers = [
  {
    name: 'Starter',
    price: '$299',
    description: 'Perfect for small projects and quick turnarounds.',
    features: [
      'Single-page website or landing page',
      'Responsive design',
      'Basic SEO setup',
      'Contact form integration',
      '1 round of revisions',
    ],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Professional',
    price: '$499',
    description: 'Ideal for growing businesses that need more features.',
    features: [
      'Multi-page website or web app',
      'Custom UI/UX design',
      'Database integration',
      'Authentication system',
      'API integrations',
      '3 rounds of revisions',
    ],
    cta: 'Go Professional',
    highlighted: true,
  },
  {
    name: 'Premium',
    price: '$799',
    description: 'For complex projects requiring end-to-end solutions.',
    features: [
      'Full-stack application',
      'Advanced features & workflows',
      'Third-party API integrations',
      'Payment processing setup',
      'Deployment & DevOps',
      'Priority support',
      'Unlimited revisions',
    ],
    cta: 'Go Premium',
    highlighted: false,
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={null} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-blue-600 to-indigo-600 px-4 py-24 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Build Your Digital Future
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-blue-100 sm:text-xl">
              Custom software solutions crafted with modern technologies, clean
              code, and a relentless focus on your success. From concept to
              deployment, we bring your vision to life.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/services">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50"
                >
                  Browse Services
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10"
                >
                  Request a Quote
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Services Overview Section */}
        <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Our Services
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                From web apps to mobile solutions, we offer a comprehensive
                range of development services tailored to your business.
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <Card
                  key={service.title}
                  className="transition-shadow hover:shadow-md"
                >
                  <CardContent className="pt-6">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50">
                      <service.icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="bg-gray-50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                How It Works
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                A simple, transparent process from start to finish.
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.number} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
                    {step.number}
                  </div>
                  <div className="mt-4 flex items-center justify-center">
                    <step.icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <h3 className="mt-3 text-xl font-semibold text-gray-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview Section */}
        <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Simple, Transparent Pricing
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
                Choose a plan that fits your project. All tiers include direct
                communication and quality assurance.
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
              {pricingTiers.map((tier) => (
                <Card
                  key={tier.name}
                  className={
                    tier.highlighted
                      ? 'relative border-2 border-blue-600 shadow-lg'
                      : ''
                  }
                >
                  {tier.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="rounded-full bg-blue-600 px-4 py-1 text-xs font-semibold text-white">
                        Most Popular
                      </span>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle>{tier.name}</CardTitle>
                    <CardDescription>{tier.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-6">
                      <span className="text-4xl font-extrabold text-gray-900">
                        {tier.price}
                      </span>
                      <span className="ml-1 text-sm text-gray-500">
                        / project
                      </span>
                    </div>
                    <ul className="space-y-3">
                      {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-600" />
                          <span className="text-sm text-gray-600">
                            {feature}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Link href="/contact" className="w-full">
                      <Button
                        className="w-full"
                        variant={tier.highlighted ? 'default' : 'outline'}
                      >
                        {tier.cta}
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-br from-blue-600 to-indigo-600 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to Get Started?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">
              Let&apos;s discuss your project and find the perfect solution for
              your business. No commitment required.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/services">
                <Button
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50"
                >
                  Browse Services
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white text-white hover:bg-white/10"
                >
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Floating AI Assistant */}
      <AIAssistantWrapper />
    </div>
  );
}
