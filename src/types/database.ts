export type UserRole = 'client' | 'provider' | 'admin';
export type ServiceType = 'fixed' | 'custom';
export type QuoteStatus = 'pending' | 'quoted' | 'accepted' | 'declined' | 'expired';
export type ProjectStatus = 'pending' | 'in_progress' | 'review' | 'completed' | 'cancelled';
export type MilestoneStatus = 'pending' | 'in_progress' | 'completed' | 'paid';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export type InvoiceType = 'one_time' | 'recurring' | 'milestone';
export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded';
export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'paused';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  phone: string | null;
  company: string | null;
  created_at: string;
  updated_at: string;
}

export interface Provider {
  id: string;
  user_id: string;
  business_name: string;
  bio: string | null;
  specialties: string[];
  hourly_rate: number | null;
  portfolio_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  provider_id: string;
  title: string;
  slug: string;
  description: string;
  short_description: string | null;
  category: string;
  service_type: ServiceType;
  base_price: number | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServicePackage {
  id: string;
  service_id: string;
  name: string;
  description: string | null;
  price: number;
  delivery_days: number;
  features: string[];
  is_popular: boolean;
  sort_order: number;
}

export interface QuoteRequest {
  id: string;
  client_id: string;
  service_id: string | null;
  title: string;
  description: string;
  budget_min: number | null;
  budget_max: number | null;
  timeline: string | null;
  attachments: string[];
  status: QuoteStatus;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  quote_request_id: string;
  provider_id: string;
  amount: number;
  description: string;
  estimated_days: number;
  valid_until: string;
  status: QuoteStatus;
  created_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  provider_id: string;
  service_id: string | null;
  quote_id: string | null;
  title: string;
  description: string | null;
  status: ProjectStatus;
  total_amount: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  amount: number;
  due_date: string | null;
  status: MilestoneStatus;
  sort_order: number;
  completed_at: string | null;
}

export interface Deliverable {
  id: string;
  project_id: string;
  milestone_id: string | null;
  title: string;
  description: string | null;
  file_url: string;
  file_name: string;
  file_size: number;
  file_type: string;
  uploaded_by: string;
  uploaded_at: string;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  project_id: string | null;
  client_id: string;
  provider_id: string;
  milestone_id: string | null;
  subscription_id: string | null;
  type: InvoiceType;
  subtotal: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  due_date: string;
  paid_at: string | null;
  stripe_invoice_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface Subscription {
  id: string;
  client_id: string;
  provider_id: string;
  service_id: string;
  stripe_subscription_id: string | null;
  stripe_price_id: string | null;
  status: SubscriptionStatus;
  amount: number;
  interval: 'month' | 'year';
  current_period_start: string;
  current_period_end: string;
  cancelled_at: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  stripe_payment_intent_id: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
}

export interface Message {
  id: string;
  project_id: string;
  sender_id: string;
  content: string;
  attachments: string[];
  is_read: boolean;
  created_at: string;
}
