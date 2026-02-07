import Anthropic from '@anthropic-ai/sdk';

let client: Anthropic | null = null;

export function getAIClient(): Anthropic {
  if (!client) {
    client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY!,
    });
  }
  return client;
}

export interface EstimateResult {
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

export interface RequirementsAnalysis {
  completenessScore: number; // 0-100
  missingAreas: string[];
  suggestedQuestions: string[];
  refinedDescription: string;
  detectedCategory: string;
  detectedFeatures: string[];
}

export interface AutoEvaluation {
  feasibility: 'feasible' | 'needs_discussion' | 'infeasible';
  confidence: number; // 0-100
  canAutoStart: boolean;
  reason: string;
  suggestedApproach: string;
  requiredClarifications: string[];
}

// ── Prompt templates ─────────────────────────────────────────────────

export const PROMPTS = {
  estimate: (title: string, description: string, category: string, budget?: string) => `
You are a senior software development project estimator for Chinstrap Tech, a custom software development firm.

Analyze the following project request and provide a detailed estimate.

Project Title: ${title}
Category: ${category}
Description: ${description}
${budget ? `Client Budget Range: ${budget}` : 'No budget specified'}

Respond with ONLY valid JSON matching this exact structure (no markdown, no backticks):
{
  "complexity": "low" | "medium" | "high" | "very_high",
  "estimatedHours": { "min": number, "max": number },
  "estimatedCost": { "min": number, "max": number },
  "suggestedMilestones": [
    {
      "title": "string",
      "description": "string",
      "estimatedHours": number,
      "percentOfTotal": number
    }
  ],
  "technologiesRecommended": ["string"],
  "risks": ["string"],
  "clarifyingQuestions": ["string"],
  "summary": "string - 2-3 sentence summary of the estimate"
}

Cost should be in USD (not cents). Use these rate guidelines:
- Simple static sites: $50-80/hr
- Dynamic web apps: $80-120/hr
- Complex systems/APIs: $120-180/hr
- Specialized/ML work: $150-250/hr

Provide 3-5 milestones that cover the full project lifecycle (discovery, implementation, testing, deployment).
Include 2-4 risks and 2-4 clarifying questions that would help refine the estimate.
`,

  analyzeRequirements: (description: string, conversationHistory?: string) => `
You are a requirements analyst for Chinstrap Tech. Your job is to help clients articulate their software needs clearly.

${conversationHistory ? `Previous conversation:\n${conversationHistory}\n\n` : ''}

Client's project description:
${description}

Analyze the requirements and respond with ONLY valid JSON (no markdown, no backticks):
{
  "completenessScore": number (0-100, how well-defined the requirements are),
  "missingAreas": ["areas not covered in the description"],
  "suggestedQuestions": ["specific questions to ask the client to fill gaps"],
  "refinedDescription": "a clearer, more structured version of their description",
  "detectedCategory": "Web Development" | "Custom Software" | "E-Commerce" | "API Development" | "Open Source Customization" | "Mobile App" | "Other",
  "detectedFeatures": ["list of features/capabilities detected in the description"]
}

Focus on practical gaps: authentication needs, data storage, integrations, user roles, deployment requirements, scale expectations, and design preferences.
`,

  assistantChat: (
    projectContext: string,
    userMessage: string,
    conversationHistory: string
  ) => `
You are the Chinstrap Tech AI assistant. You help potential clients refine their project requirements and understand what's possible.

You are knowledgeable about:
- Web development (React, Next.js, Node.js, Python, etc.)
- Mobile development (React Native, Flutter)
- API design and integrations
- Database design
- Cloud deployment and DevOps
- Open source software customization
- E-commerce solutions
- Pricing and timelines for software projects

Project context so far:
${projectContext}

Conversation history:
${conversationHistory}

User's latest message:
${userMessage}

Respond naturally and helpfully. If the user's requirements are vague, ask clarifying questions. If they ask about pricing, give ranges based on complexity. Always be honest about what's feasible.

Keep responses concise (2-4 paragraphs max). If you detect they have enough detail for a quote, suggest they submit a formal quote request.
`,

  autoEvaluate: (
    title: string,
    description: string,
    category: string,
    budget: string,
    estimate: string
  ) => `
You are an autonomous project evaluator for Chinstrap Tech. Given a project request and its AI-generated estimate, determine if this project can be automatically started or needs human review.

Project Title: ${title}
Category: ${category}
Description: ${description}
Client Budget: ${budget}
AI Estimate: ${estimate}

Evaluate and respond with ONLY valid JSON (no markdown, no backticks):
{
  "feasibility": "feasible" | "needs_discussion" | "infeasible",
  "confidence": number (0-100),
  "canAutoStart": boolean,
  "reason": "explanation of the evaluation",
  "suggestedApproach": "high-level approach if feasible",
  "requiredClarifications": ["list of must-answer questions before starting"]
}

Rules for canAutoStart = true (ALL must be met):
- feasibility is "feasible"
- confidence >= 80
- Client budget covers at minimum the low estimate
- Requirements are clear enough (no critical ambiguities)
- Project is a well-understood type (standard website, landing page, simple CRUD app, etc.)
- No significant risks identified

If any rule fails, canAutoStart must be false.
`,
};
