'use client';

import { useState } from 'react';
import { Loader2, Brain, Clock, DollarSign, AlertTriangle, HelpCircle, Cpu, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface EstimateResult {
  complexity: 'low' | 'medium' | 'high' | 'very_high';
  estimatedHours: { min: number; max: number };
  estimatedCost: { min: number; max: number };
  suggestedMilestones: {
    title: string;
    description: string;
    estimatedHours: number;
    percentOfTotal: number;
  }[];
  technologiesRecommended: string[];
  risks: string[];
  clarifyingQuestions: string[];
  summary: string;
}

interface AIEstimateDisplayProps {
  title: string;
  description: string;
  category: string;
  budgetMin?: string;
  budgetMax?: string;
}

const complexityColors = {
  low: 'success',
  medium: 'default',
  high: 'warning',
  very_high: 'danger',
} as const;

const complexityLabels = {
  low: 'Low Complexity',
  medium: 'Medium Complexity',
  high: 'High Complexity',
  very_high: 'Very High Complexity',
};

export default function AIEstimateDisplay({
  title,
  description,
  category,
  budgetMin,
  budgetMax,
}: AIEstimateDisplayProps) {
  const [estimate, setEstimate] = useState<EstimateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(false);

  async function fetchEstimate() {
    if (!title.trim() || !description.trim()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/ai/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category,
          budgetMin: budgetMin ? parseFloat(budgetMin) : undefined,
          budgetMax: budgetMax ? parseFloat(budgetMax) : undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || 'Failed to generate estimate');
      }

      const data = await res.json();
      setEstimate(data);
      setExpanded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  if (!estimate && !loading) {
    return (
      <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-4">
        <div className="flex items-start gap-3">
          <Brain className="mt-0.5 h-5 w-5 text-blue-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-blue-900">AI Project Estimator</p>
            <p className="mt-1 text-sm text-blue-700">
              Get an instant AI-powered estimate for your project including cost range,
              timeline, and suggested milestones.
            </p>
            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
            <Button
              size="sm"
              className="mt-3"
              onClick={fetchEstimate}
              disabled={!title.trim() || !description.trim()}
            >
              <Brain className="h-4 w-4" />
              Generate Estimate
            </Button>
            {(!title.trim() || !description.trim()) && (
              <p className="mt-2 text-xs text-blue-600">
                Fill in the project title and description first.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="rounded-lg border border-blue-100 bg-blue-50/50 p-6">
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-blue-900">
            Analyzing your project requirements...
          </p>
        </div>
      </div>
    );
  }

  if (!estimate) return null;

  return (
    <Card className="border-blue-200 bg-gradient-to-br from-blue-50/50 to-indigo-50/50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-base">AI Estimate</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={complexityColors[estimate.complexity]}>
              {complexityLabels[estimate.complexity]}
            </Badge>
            <button
              onClick={() => setExpanded(!expanded)}
              className="rounded p-1 text-gray-400 hover:text-gray-600"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <p className="mt-2 text-sm text-gray-600">{estimate.summary}</p>
      </CardHeader>

      {/* Always-visible key metrics */}
      <CardContent className="pb-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-white/80 p-3 ring-1 ring-gray-200/50">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Clock className="h-3.5 w-3.5" />
              Estimated Time
            </div>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              {estimate.estimatedHours.min}-{estimate.estimatedHours.max}
              <span className="ml-1 text-sm font-normal text-gray-500">hrs</span>
            </p>
          </div>
          <div className="rounded-lg bg-white/80 p-3 ring-1 ring-gray-200/50">
            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <DollarSign className="h-3.5 w-3.5" />
              Estimated Cost
            </div>
            <p className="mt-1 text-lg font-semibold text-gray-900">
              ${estimate.estimatedCost.min.toLocaleString()}-${estimate.estimatedCost.max.toLocaleString()}
            </p>
          </div>
        </div>
      </CardContent>

      {/* Expandable details */}
      {expanded && (
        <CardContent className="space-y-4 border-t border-blue-100 pt-4">
          {/* Milestones */}
          <div>
            <h4 className="mb-2 text-sm font-semibold text-gray-900">Suggested Milestones</h4>
            <div className="space-y-2">
              {estimate.suggestedMilestones.map((milestone, i) => (
                <div key={i} className="rounded-lg bg-white/80 p-3 ring-1 ring-gray-200/50">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{milestone.title}</span>
                    <span className="text-xs text-gray-500">{milestone.estimatedHours}hrs ({milestone.percentOfTotal}%)</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">{milestone.description}</p>
                  {/* Progress bar */}
                  <div className="mt-2 h-1.5 w-full rounded-full bg-gray-100">
                    <div
                      className="h-1.5 rounded-full bg-blue-500"
                      style={{ width: `${milestone.percentOfTotal}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technologies */}
          <div>
            <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
              <Cpu className="h-4 w-4" />
              Recommended Technologies
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {estimate.technologiesRecommended.map((tech) => (
                <Badge key={tech} variant="secondary">{tech}</Badge>
              ))}
            </div>
          </div>

          {/* Risks */}
          {estimate.risks.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Potential Risks
              </h4>
              <ul className="space-y-1">
                {estimate.risks.map((risk, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-400" />
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Clarifying Questions */}
          {estimate.clarifyingQuestions.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                <HelpCircle className="h-4 w-4 text-blue-500" />
                Questions to Consider
              </h4>
              <ul className="space-y-1">
                {estimate.clarifyingQuestions.map((q, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-blue-400" />
                    {q}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Refresh button */}
          <div className="flex justify-end pt-2">
            <Button variant="outline" size="sm" onClick={fetchEstimate} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              Re-estimate
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
