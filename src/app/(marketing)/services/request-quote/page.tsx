'use client';

import { Suspense, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, ChevronLeft, Check, Upload, FileText, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import AIEstimateDisplay from '@/components/ai-estimate-display';
import AIAssistant from '@/components/ai-assistant';
import { createClient } from '@/lib/supabase/client';

const CATEGORIES = [
  'Web Development',
  'Custom Software',
  'E-Commerce',
  'API Development',
  'Open Source Customization',
  'Mobile App',
  'Other',
] as const;

const TIMELINES = [
  'ASAP',
  '1-2 weeks',
  '2-4 weeks',
  '1-2 months',
  '3+ months',
  'Flexible',
] as const;

const STEPS = [
  { number: 1, label: 'Project Details' },
  { number: 2, label: 'Budget & Timeline' },
  { number: 3, label: 'Review & Submit' },
] as const;

const SESSION_STORAGE_KEY = 'chinstrap_quote_form';

interface FormData {
  title: string;
  description: string;
  category: string;
  relatedService: string;
  budgetMin: string;
  budgetMax: string;
  timeline: string;
  agreedToTerms: boolean;
}

const defaultFormData: FormData = {
  title: '',
  description: '',
  category: '',
  relatedService: '',
  budgetMin: '',
  budgetMax: '',
  timeline: '',
  agreedToTerms: false,
};

export default function RequestQuotePageWrapper() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading...</div>
      </div>
    }>
      <RequestQuotePage />
    </Suspense>
  );
}

function RequestQuotePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Restore form data from sessionStorage on mount and pick up related service from URL
  useEffect(() => {
    const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as FormData;
        setFormData(parsed);
      } catch {
        // ignore malformed data
      }
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }

    const serviceParam = searchParams.get('service');
    if (serviceParam) {
      setFormData((prev) => ({ ...prev, relatedService: serviceParam }));
    }
  }, [searchParams]);

  function updateField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function validateStep1(): boolean {
    const stepErrors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.title.trim()) {
      stepErrors.title = 'Project title is required';
    }
    if (!formData.description.trim()) {
      stepErrors.description = 'Project description is required';
    }
    if (!formData.category) {
      stepErrors.category = 'Please select a category';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  function validateStep2(): boolean {
    const stepErrors: Partial<Record<keyof FormData, string>> = {};
    if (formData.budgetMin && formData.budgetMax) {
      const min = parseFloat(formData.budgetMin);
      const max = parseFloat(formData.budgetMax);
      if (!isNaN(min) && !isNaN(max) && min > max) {
        stepErrors.budgetMin = 'Minimum budget cannot exceed maximum';
      }
    }
    if (formData.budgetMin && isNaN(parseFloat(formData.budgetMin))) {
      stepErrors.budgetMin = 'Please enter a valid number';
    }
    if (formData.budgetMax && isNaN(parseFloat(formData.budgetMax))) {
      stepErrors.budgetMax = 'Please enter a valid number';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  function validateStep3(): boolean {
    const stepErrors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.agreedToTerms) {
      stepErrors.agreedToTerms = 'You must accept the terms to continue';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  }

  function handleNext() {
    if (currentStep === 1 && !validateStep1()) return;
    if (currentStep === 2 && !validateStep2()) return;
    setCurrentStep((s) => Math.min(s + 1, 3));
  }

  function handleBack() {
    setErrors({});
    setCurrentStep((s) => Math.max(s - 1, 1));
  }

  async function handleSubmit() {
    if (!validateStep3()) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        // Save form data so it persists across the redirect
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(formData));
        router.push('/login?redirect=/services/request-quote');
        return;
      }

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        related_service: formData.relatedService || null,
        budget_min: formData.budgetMin ? parseFloat(formData.budgetMin) : null,
        budget_max: formData.budgetMax ? parseFloat(formData.budgetMax) : null,
        timeline: formData.timeline || null,
      };

      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || 'Failed to submit quote request');
      }

      setSubmitSuccess(true);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);

      setTimeout(() => {
        router.push('/dashboard');
      }, 2500);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  // ── Progress indicator ───────────────────────────────────────────────
  function ProgressIndicator() {
    return (
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {STEPS.map((step, idx) => {
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;

            return (
              <div key={step.number} className="flex flex-1 items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${
                      isCompleted
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : isActive
                          ? 'border-blue-600 bg-white text-blue-600'
                          : 'border-gray-300 bg-white text-gray-400'
                    }`}
                  >
                    {isCompleted ? <Check className="h-5 w-5" /> : step.number}
                  </div>
                  <span
                    className={`mt-2 text-xs font-medium ${
                      isActive || isCompleted ? 'text-blue-600' : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {idx < STEPS.length - 1 && (
                  <div
                    className={`mx-3 mt-[-1.25rem] h-0.5 flex-1 transition-colors ${
                      currentStep > step.number ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Step 1: Project Details ──────────────────────────────────────────
  function Step1() {
    return (
      <div className="space-y-6">
        <div>
          <Input
            id="title"
            label="Project Title"
            placeholder="e.g. Company Website Redesign"
            value={formData.title}
            onChange={(e) => updateField('title', e.target.value)}
            error={errors.title}
          />
        </div>

        <div>
          <Textarea
            id="description"
            label="Description / Requirements"
            placeholder="Describe your project, goals, and any specific requirements..."
            rows={6}
            value={formData.description}
            onChange={(e) => updateField('description', e.target.value)}
            error={errors.description}
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id="category"
            value={formData.category}
            onChange={(e) => updateField('category', e.target.value)}
            className={`flex h-10 w-full rounded-lg border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.category ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>

        <div>
          <Input
            id="relatedService"
            label="Related Service (optional)"
            placeholder="e.g. Web Development"
            value={formData.relatedService}
            onChange={(e) => updateField('relatedService', e.target.value)}
          />
          <p className="mt-1 text-xs text-gray-500">
            If you came from a specific service page, this may already be filled in.
          </p>
        </div>
      </div>
    );
  }

  // ── Step 2: Budget & Timeline ────────────────────────────────────────
  function Step2() {
    return (
      <div className="space-y-6">
        <div>
          <p className="block text-sm font-medium text-gray-700 mb-3">Budget Range (USD)</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="budgetMin"
              label="Minimum"
              type="number"
              min="0"
              placeholder="e.g. 1000"
              value={formData.budgetMin}
              onChange={(e) => updateField('budgetMin', e.target.value)}
              error={errors.budgetMin}
            />
            <Input
              id="budgetMax"
              label="Maximum"
              type="number"
              min="0"
              placeholder="e.g. 5000"
              value={formData.budgetMax}
              onChange={(e) => updateField('budgetMax', e.target.value)}
              error={errors.budgetMax}
            />
          </div>
        </div>

        <div>
          <label htmlFor="timeline" className="block text-sm font-medium text-gray-700 mb-1">
            Timeline Preference
          </label>
          <select
            id="timeline"
            value={formData.timeline}
            onChange={(e) => updateField('timeline', e.target.value)}
            className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a timeline</option>
            {TIMELINES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* AI Estimate */}
        <AIEstimateDisplay
          title={formData.title}
          description={formData.description}
          category={formData.category}
          budgetMin={formData.budgetMin}
          budgetMax={formData.budgetMax}
        />

        {/* File attachment placeholder */}
        <div>
          <p className="block text-sm font-medium text-gray-700 mb-1">File Attachments</p>
          <div className="relative rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition-colors hover:border-gray-400">
            <Upload className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-3 text-sm font-medium text-gray-600">
              Drag and drop files here, or click to browse
            </p>
            <p className="mt-1 text-xs text-gray-400">PDF, PNG, JPG, DOCX up to 10 MB</p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-md bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
              <FileText className="h-3.5 w-3.5" />
              File upload coming soon
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 3: Review & Submit ──────────────────────────────────────────
  function Step3() {
    const summaryRows: { label: string; value: string }[] = [
      { label: 'Project Title', value: formData.title },
      { label: 'Description', value: formData.description },
      { label: 'Category', value: formData.category },
      ...(formData.relatedService
        ? [{ label: 'Related Service', value: formData.relatedService }]
        : []),
      ...(formData.budgetMin || formData.budgetMax
        ? [
            {
              label: 'Budget Range',
              value: `$${formData.budgetMin || '0'} - $${formData.budgetMax || '...'}`,
            },
          ]
        : []),
      ...(formData.timeline ? [{ label: 'Timeline', value: formData.timeline }] : []),
    ];

    return (
      <div className="space-y-6">
        <div className="rounded-lg border border-gray-200 bg-gray-50 divide-y divide-gray-200">
          {summaryRows.map((row) => (
            <div key={row.label} className="px-4 py-3 sm:grid sm:grid-cols-3 sm:gap-4">
              <dt className="text-sm font-medium text-gray-500">{row.label}</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0 whitespace-pre-wrap break-words">
                {row.value}
              </dd>
            </div>
          ))}
        </div>

        <div>
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={formData.agreedToTerms}
              onChange={(e) => updateField('agreedToTerms', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">
              I understand this is a quote request and not a commitment
            </span>
          </label>
          {errors.agreedToTerms && (
            <p className="mt-1 ml-7 text-sm text-red-600">{errors.agreedToTerms}</p>
          )}
        </div>

        {submitError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}
      </div>
    );
  }

  // ── Success screen ───────────────────────────────────────────────────
  if (submitSuccess) {
    return (
      <div className="flex min-h-screen flex-col bg-gray-50">
        <Navbar user={null} />
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <Card className="mx-auto w-full max-w-lg text-center">
            <CardContent className="py-12">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                <Check className="h-7 w-7 text-green-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900">Quote Request Submitted</h2>
              <p className="mt-2 text-gray-600">
                Thank you! We&apos;ve received your request and will be in touch within 1-2 business
                days.
              </p>
              <p className="mt-4 text-sm text-gray-500">Redirecting to your dashboard...</p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // ── Main render ──────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar user={null} />

      <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          {/* Page heading */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Request a Quote</h1>
            <p className="mt-2 text-gray-600">
              Tell us about your project and we&apos;ll get back to you with a tailored proposal.
            </p>
          </div>

          {/* Progress indicator */}
          <ProgressIndicator />

          {/* Form card */}
          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && 'Project Details'}
                {currentStep === 2 && 'Budget & Timeline'}
                {currentStep === 3 && 'Review & Submit'}
              </CardTitle>
              <CardDescription>
                {currentStep === 1 &&
                  'Provide key information about what you need built.'}
                {currentStep === 2 &&
                  'Help us understand your budget and schedule expectations.'}
                {currentStep === 3 &&
                  'Review your information before submitting.'}
              </CardDescription>
            </CardHeader>

            <CardContent>
              {currentStep === 1 && <Step1 />}
              {currentStep === 2 && <Step2 />}
              {currentStep === 3 && <Step3 />}

              {/* Navigation buttons */}
              <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-6">
                {currentStep > 1 ? (
                  <Button variant="outline" onClick={handleBack}>
                    <ChevronLeft className="h-4 w-4" />
                    Back
                  </Button>
                ) : (
                  <Link href="/services">
                    <Button variant="ghost">Cancel</Button>
                  </Link>
                )}

                {currentStep < 3 ? (
                  <Button onClick={handleNext}>
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={handleSubmit} disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Quote Request'
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Helper text */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Have questions?{' '}
            <Link href="/contact" className="font-medium text-blue-600 hover:text-blue-500">
              Contact us
            </Link>{' '}
            and we&apos;ll be happy to help.
          </p>
        </div>
      </main>

      <Footer />

      {/* Floating AI Assistant */}
      <AIAssistant
        projectContext={`Title: ${formData.title}\nCategory: ${formData.category}\nDescription: ${formData.description}\nBudget: $${formData.budgetMin || '?'} - $${formData.budgetMax || '?'}\nTimeline: ${formData.timeline || 'Not specified'}`}
      />
    </div>
  );
}
