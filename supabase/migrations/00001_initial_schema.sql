-- ============================================
-- Chinstrap Tech Services Marketplace
-- Initial Database Schema
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'provider', 'admin')),
  phone TEXT,
  company TEXT,
  stripe_customer_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- PROVIDERS
-- ============================================
CREATE TABLE providers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  bio TEXT,
  specialties TEXT[] DEFAULT '{}',
  hourly_rate INTEGER, -- in cents
  portfolio_url TEXT,
  stripe_account_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE TRIGGER providers_updated_at
  BEFORE UPDATE ON providers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- SERVICES
-- ============================================
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description TEXT,
  category TEXT NOT NULL,
  service_type TEXT NOT NULL DEFAULT 'fixed' CHECK (service_type IN ('fixed', 'custom')),
  base_price INTEGER, -- in cents
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_provider ON services(provider_id);
CREATE INDEX idx_services_category ON services(category);
CREATE INDEX idx_services_slug ON services(slug);

CREATE TRIGGER services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- SERVICE PACKAGES (pricing tiers)
-- ============================================
CREATE TABLE service_packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL, -- in cents
  delivery_days INTEGER NOT NULL,
  features JSONB NOT NULL DEFAULT '[]',
  is_popular BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_packages_service ON service_packages(service_id);

-- ============================================
-- QUOTE REQUESTS
-- ============================================
CREATE TABLE quote_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  budget_min INTEGER, -- in cents
  budget_max INTEGER, -- in cents
  timeline TEXT,
  attachments TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'quoted', 'accepted', 'declined', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quotes_client ON quote_requests(client_id);
CREATE INDEX idx_quotes_status ON quote_requests(status);

CREATE TRIGGER quote_requests_updated_at
  BEFORE UPDATE ON quote_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- QUOTES (provider responses to quote requests)
-- ============================================
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_request_id UUID NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- in cents
  description TEXT NOT NULL,
  estimated_days INTEGER NOT NULL,
  valid_until TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_quotes_request ON quotes(quote_request_id);
CREATE INDEX idx_quotes_provider ON quotes(provider_id);

-- ============================================
-- PROJECTS
-- ============================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  quote_id UUID REFERENCES quotes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'review', 'completed', 'cancelled')),
  total_amount INTEGER NOT NULL DEFAULT 0, -- in cents
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_client ON projects(client_id);
CREATE INDEX idx_projects_provider ON projects(provider_id);
CREATE INDEX idx_projects_status ON projects(status);

CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- PROJECT MILESTONES
-- ============================================
CREATE TABLE project_milestones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  amount INTEGER NOT NULL DEFAULT 0, -- in cents
  due_date TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'paid')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ
);

CREATE INDEX idx_milestones_project ON project_milestones(project_id);

-- ============================================
-- DELIVERABLES
-- ============================================
CREATE TABLE deliverables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES project_milestones(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL DEFAULT 0,
  file_type TEXT NOT NULL DEFAULT '',
  uploaded_by UUID NOT NULL REFERENCES profiles(id),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_deliverables_project ON deliverables(project_id);
CREATE INDEX idx_deliverables_milestone ON deliverables(milestone_id);

-- ============================================
-- INVOICES
-- ============================================
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number TEXT NOT NULL UNIQUE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  milestone_id UUID REFERENCES project_milestones(id) ON DELETE SET NULL,
  subscription_id UUID,  -- FK added after subscriptions table
  type TEXT NOT NULL DEFAULT 'one_time' CHECK (type IN ('one_time', 'recurring', 'milestone')),
  subtotal INTEGER NOT NULL DEFAULT 0, -- in cents
  tax INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
  due_date TIMESTAMPTZ NOT NULL,
  paid_at TIMESTAMPTZ,
  stripe_invoice_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoices_client ON invoices(client_id);
CREATE INDEX idx_invoices_provider ON invoices(provider_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_number ON invoices(invoice_number);

CREATE TRIGGER invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- INVOICE ITEMS
-- ============================================
CREATE TABLE invoice_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1,
  unit_price INTEGER NOT NULL, -- in cents
  amount INTEGER NOT NULL -- in cents
);

CREATE INDEX idx_invoice_items_invoice ON invoice_items(invoice_id);

-- ============================================
-- SUBSCRIPTIONS
-- ============================================
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT,
  stripe_price_id TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'past_due', 'cancelled', 'paused')),
  amount INTEGER NOT NULL, -- in cents
  interval TEXT NOT NULL DEFAULT 'month' CHECK (interval IN ('month', 'year')),
  current_period_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_period_end TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '1 month',
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_client ON subscriptions(client_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

-- Add FK from invoices to subscriptions
ALTER TABLE invoices
  ADD CONSTRAINT fk_invoices_subscription
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL;

-- ============================================
-- PAYMENTS
-- ============================================
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL, -- in cents
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'succeeded', 'failed', 'refunded')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_invoice ON payments(invoice_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================
-- MESSAGES (project communication)
-- ============================================
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  attachments TEXT[] DEFAULT '{}',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_project ON messages(project_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, update own
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Providers: public read, owner update
CREATE POLICY "Providers are viewable by everyone" ON providers FOR SELECT USING (is_active = true);
CREATE POLICY "Provider can update own record" ON providers FOR UPDATE USING (auth.uid() = user_id);

-- Services: public read active, provider manages own
CREATE POLICY "Active services are public" ON services FOR SELECT USING (is_active = true);
CREATE POLICY "Provider manages own services" ON services FOR ALL USING (
  provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);

-- Service packages: public read
CREATE POLICY "Packages are public" ON service_packages FOR SELECT USING (true);
CREATE POLICY "Provider manages packages" ON service_packages FOR ALL USING (
  service_id IN (SELECT id FROM services WHERE provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);

-- Quote requests: client sees own, provider sees all
CREATE POLICY "Client sees own quotes" ON quote_requests FOR SELECT USING (client_id = auth.uid());
CREATE POLICY "Provider sees all quotes" ON quote_requests FOR SELECT USING (
  auth.uid() IN (SELECT user_id FROM providers)
);
CREATE POLICY "Client creates quotes" ON quote_requests FOR INSERT WITH CHECK (client_id = auth.uid());
CREATE POLICY "Client updates own quotes" ON quote_requests FOR UPDATE USING (client_id = auth.uid());

-- Quotes: involved parties can see
CREATE POLICY "Quote parties can view" ON quotes FOR SELECT USING (
  provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
  OR quote_request_id IN (SELECT id FROM quote_requests WHERE client_id = auth.uid())
);
CREATE POLICY "Provider creates quotes" ON quotes FOR INSERT WITH CHECK (
  provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);

-- Projects: involved parties
CREATE POLICY "Project parties can view" ON projects FOR SELECT USING (
  client_id = auth.uid()
  OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);
CREATE POLICY "Provider manages projects" ON projects FOR UPDATE USING (
  provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);

-- Milestones: project parties
CREATE POLICY "Milestone parties can view" ON project_milestones FOR SELECT USING (
  project_id IN (SELECT id FROM projects WHERE client_id = auth.uid()
    OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);
CREATE POLICY "Provider manages milestones" ON project_milestones FOR ALL USING (
  project_id IN (SELECT id FROM projects WHERE provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);

-- Deliverables: project parties
CREATE POLICY "Deliverable parties can view" ON deliverables FOR SELECT USING (
  project_id IN (SELECT id FROM projects WHERE client_id = auth.uid()
    OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);
CREATE POLICY "Project members upload deliverables" ON deliverables FOR INSERT WITH CHECK (
  uploaded_by = auth.uid()
);

-- Invoices: involved parties
CREATE POLICY "Invoice parties can view" ON invoices FOR SELECT USING (
  client_id = auth.uid()
  OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);
CREATE POLICY "Provider manages invoices" ON invoices FOR ALL USING (
  provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);

-- Invoice items: follows invoice access
CREATE POLICY "Invoice item access follows invoice" ON invoice_items FOR SELECT USING (
  invoice_id IN (SELECT id FROM invoices WHERE client_id = auth.uid()
    OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);

-- Subscriptions: involved parties
CREATE POLICY "Subscription parties can view" ON subscriptions FOR SELECT USING (
  client_id = auth.uid()
  OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid())
);

-- Payments: follows invoice access
CREATE POLICY "Payment access follows invoice" ON payments FOR SELECT USING (
  invoice_id IN (SELECT id FROM invoices WHERE client_id = auth.uid()
    OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);

-- Messages: project parties
CREATE POLICY "Message parties can view" ON messages FOR SELECT USING (
  project_id IN (SELECT id FROM projects WHERE client_id = auth.uid()
    OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);
CREATE POLICY "Project members send messages" ON messages FOR INSERT WITH CHECK (
  sender_id = auth.uid()
  AND project_id IN (SELECT id FROM projects WHERE client_id = auth.uid()
    OR provider_id IN (SELECT id FROM providers WHERE user_id = auth.uid()))
);
