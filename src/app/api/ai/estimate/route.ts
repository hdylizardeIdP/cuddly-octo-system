import { NextRequest, NextResponse } from 'next/server';
import { getAIClient, PROMPTS, EstimateResult } from '@/lib/ai/client';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, category, budgetMin, budgetMax } = body;

    if (!title || !description) {
      return NextResponse.json(
        { error: 'Title and description are required' },
        { status: 400 }
      );
    }

    let budget: string | undefined;
    if (budgetMin !== undefined && budgetMax !== undefined) {
      budget = `$${budgetMin} - $${budgetMax}`;
    } else if (budgetMin !== undefined) {
      budget = `$${budgetMin}+`;
    } else if (budgetMax !== undefined) {
      budget = `Up to $${budgetMax}`;
    }

    const ai = getAIClient();
    const prompt = PROMPTS.estimate(title, description, category, budget);

    const message = await ai.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    const text =
      message.content[0].type === 'text' ? message.content[0].text : '';

    let result: EstimateResult;
    try {
      result = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Estimate API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
