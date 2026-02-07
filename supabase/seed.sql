-- ============================================
-- Seed data for development
-- Run after creating a user via Supabase Auth
-- ============================================

-- NOTE: Replace the UUID below with your actual user ID from Supabase Auth
-- after signing up. These are placeholder UUIDs for schema reference.

-- Example: Set yourself as admin + provider
-- UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';

-- Example provider setup (run after creating your account):
/*
INSERT INTO providers (user_id, business_name, bio, specialties, hourly_rate, is_active)
VALUES (
  'YOUR_USER_UUID_HERE',
  'Chinstrap Tech',
  'Custom software solutions for businesses and individuals. From websites to full-stack applications, we build what you need.',
  ARRAY['Web Development', 'Mobile Apps', 'Custom Software', 'Open Source Customization', 'API Development'],
  15000, -- $150/hour in cents
  true
);
*/

-- Example services (run after creating provider):
/*
INSERT INTO services (provider_id, title, slug, description, short_description, category, service_type, base_price, sort_order) VALUES
(
  'YOUR_PROVIDER_UUID_HERE',
  'Personal Website',
  'personal-website',
  'A beautiful, responsive personal website built with modern technologies. Includes custom design, mobile optimization, SEO setup, and deployment. Perfect for portfolios, blogs, or personal branding.',
  'Custom personal website with modern design and SEO optimization.',
  'Web Development',
  'fixed',
  49900, -- $499
  1
),
(
  'YOUR_PROVIDER_UUID_HERE',
  'Business Website',
  'business-website',
  'Professional business website with all the features you need: contact forms, service pages, team sections, testimonials, and more. Includes CMS integration for easy content management.',
  'Professional business website with CMS and all essential features.',
  'Web Development',
  'fixed',
  149900, -- $1,499
  2
),
(
  'YOUR_PROVIDER_UUID_HERE',
  'E-Commerce Store',
  'ecommerce-store',
  'Full-featured online store with product management, shopping cart, secure checkout, inventory tracking, and order management. Integrates with Stripe for payment processing.',
  'Complete online store with payments, inventory, and order management.',
  'Web Development',
  'fixed',
  299900, -- $2,999
  3
),
(
  'YOUR_PROVIDER_UUID_HERE',
  'Custom Software Development',
  'custom-software',
  'Need something unique? We build custom software solutions tailored to your specific requirements. From internal tools to customer-facing applications, we handle it all.',
  'Bespoke software built to your exact specifications.',
  'Custom Development',
  'custom',
  NULL,
  4
),
(
  'YOUR_PROVIDER_UUID_HERE',
  'Open Source Customization',
  'open-source-customization',
  'Take any open source project and customize it for your needs. We can modify, extend, and deploy open source software with your branding and custom features.',
  'Customize and deploy open source software for your needs.',
  'Custom Development',
  'custom',
  NULL,
  5
),
(
  'YOUR_PROVIDER_UUID_HERE',
  'API Development & Integration',
  'api-development',
  'Design, build, and integrate RESTful or GraphQL APIs. Connect your systems, automate workflows, and build the backend infrastructure your applications need.',
  'Custom API development and third-party integrations.',
  'Backend Development',
  'custom',
  NULL,
  6
);

-- Example packages for Personal Website service:
INSERT INTO service_packages (service_id, name, description, price, delivery_days, features, is_popular, sort_order) VALUES
(
  'PERSONAL_WEBSITE_SERVICE_UUID',
  'Starter',
  'Perfect for a simple personal presence',
  29900, -- $299
  7,
  '["Up to 3 pages", "Responsive design", "Contact form", "Basic SEO", "1 round of revisions"]'::jsonb,
  false,
  1
),
(
  'PERSONAL_WEBSITE_SERVICE_UUID',
  'Professional',
  'Everything you need for a strong online presence',
  49900, -- $499
  14,
  '["Up to 7 pages", "Custom design", "Blog integration", "Advanced SEO", "Social media links", "Analytics setup", "3 rounds of revisions"]'::jsonb,
  true,
  2
),
(
  'PERSONAL_WEBSITE_SERVICE_UUID',
  'Premium',
  'The complete package with ongoing support',
  79900, -- $799
  21,
  '["Unlimited pages", "Premium custom design", "Blog with CMS", "Full SEO suite", "Email newsletter setup", "Performance optimization", "Unlimited revisions", "30 days support"]'::jsonb,
  false,
  3
);
*/
