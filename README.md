# Chinstrap Tech - Services Marketplace

A modern services marketplace for custom software development, built with Next.js, Supabase, and Stripe.

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 15 (App Router) + React | SSR, routing, UI |
| Styling | Tailwind CSS | Responsive, Figma-friendly design |
| Auth | Supabase Auth | User registration, login, sessions |
| Database | Supabase (PostgreSQL) | Persistent data with Row Level Security |
| Payments | Stripe | One-time, recurring, milestone payments |
| Hosting | Vercel | Free tier with preview deploys |
| CI/CD | GitHub Actions | Lint, type-check, build on every PR |
| AI | Anthropic Claude API | Estimation, requirements analysis, chat assistant |

## Features

- **Service Catalog** - Browse fixed-price and custom-quote services
- **Quote Requests** - Multi-step form for custom project inquiries
- **User Dashboard** - Track projects, invoices, and deliverables
- **Admin Dashboard** - Manage users, services, projects, and invoices
- **Payments** - One-time, recurring subscriptions, and milestone-based billing via Stripe
- **Multi-provider Ready** - Data model supports adding additional service providers
- **Responsive** - Mobile-first design with Tailwind CSS

### AI-Powered Features

- **AI Project Estimator** - Instant cost/timeline estimates with suggested milestones, tech stack recommendations, and risk analysis
- **AI Requirements Assistant** - Floating chat widget that helps visitors articulate their project needs through conversation
- **AI Requirements Analyzer** - Scores completeness of project descriptions and identifies gaps
- **AI Auto-Evaluator** - Assesses whether a quote request can be auto-approved or needs human review (admin/provider only)
- **Autonomous Pipeline** (future) - End-to-end flow: client submits request -> AI estimates -> AI evaluates -> auto-approve if confidence is high -> begin implementation

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- A [Supabase](https://supabase.com) project (free tier)
- A [Stripe](https://stripe.com) account (test mode)

### 1. Clone and Install

```bash
git clone <repo-url>
cd cuddly-octo-system
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration file: `supabase/migrations/00001_initial_schema.sql`
3. Copy your project URL and anon key from **Settings > API**

### 3. Set Up Stripe

1. Get your API keys from [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
2. For webhooks, use [Stripe CLI](https://stripe.com/docs/stripe-cli) locally:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

### 4. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your actual values
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Set Up Your Provider Account

1. Register a new account at `/register`
2. In Supabase SQL Editor, promote yourself to admin:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
3. Uncomment and run the seed data in `supabase/seed.sql` (replace UUIDs with your actual IDs)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Login & register pages
│   ├── (marketing)/       # Public pages (home, services, about, contact)
│   ├── dashboard/         # User dashboard (protected)
│   ├── admin/             # Admin dashboard (protected, admin-only)
│   └── api/               # API route handlers
│       └── stripe/        # Stripe checkout & webhooks
├── components/
│   ├── ui/                # Reusable UI components (Button, Card, Input, etc.)
│   ├── forms/             # Form components
│   └── layout/            # Navbar, Footer, Sidebar
├── lib/
│   ├── supabase/          # Supabase client (browser, server, middleware)
│   ├── stripe/            # Stripe server client
│   └── utils.ts           # Utility functions
├── types/
│   └── database.ts        # TypeScript types for all DB tables
└── hooks/                 # Custom React hooks
supabase/
├── migrations/            # SQL migration files
└── seed.sql               # Sample data for development
```

## Database Schema

The database supports:
- **Profiles** - User accounts with roles (client/provider/admin)
- **Providers** - Business info for service providers
- **Services & Packages** - Service catalog with tiered pricing
- **Quote Requests & Quotes** - Custom project inquiry flow
- **Projects & Milestones** - Project tracking with milestone-based delivery
- **Deliverables** - File delivery system
- **Invoices & Invoice Items** - Flexible invoicing (one-time, recurring, milestone)
- **Subscriptions** - Recurring billing via Stripe
- **Payments** - Payment tracking with Stripe integration
- **Messages** - Project-scoped communication

All tables have Row Level Security (RLS) policies enforcing access control.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add environment variables in Vercel project settings
4. Deploy — Vercel automatically builds and deploys on push to `main`
5. Set up Stripe webhook endpoint: `https://your-domain.vercel.app/api/stripe/webhook`

### CI/CD

GitHub Actions runs on every PR:
- ESLint linting
- TypeScript type checking
- Production build verification

To enable (uncomment in `.github/workflows/ci.yml`):
- **E2E Testing** with Playwright
- **Security Scanning** with CodeQL

## Design Customization (Figma)

The UI is built with Tailwind CSS utility classes and component-based architecture, making it easy to customize:

1. **Colors** - Change the primary color by searching for `blue-600` / `blue-700` across components
2. **Components** - All UI primitives are in `src/components/ui/` — swap styling or replace entirely
3. **Layout** - Navbar, Footer, and Sidebar are in `src/components/layout/`
4. **Figma-to-Code** - Use plugins like Locofy or Figma-to-Tailwind to export designs directly

## Cost Breakdown

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| Vercel | 100GB bandwidth, unlimited deploys | $20/mo Pro |
| Supabase | 500MB DB, 50k auth users, 1GB storage | $25/mo Pro |
| Stripe | No monthly fee | 2.9% + 30c per transaction |
| GitHub Actions | 2,000 min/mo (private repos) | $0.008/min overage |
| **Total at launch** | **$0/mo + Stripe fees** | |

## License

Private - All rights reserved.
