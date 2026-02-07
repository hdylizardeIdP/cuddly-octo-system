import { NextRequest, NextResponse } from 'next/server';
import { getAIClient, PROMPTS, AutoEvaluation } from '@/lib/ai/client';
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

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || (profile.role !== 'admin' && profile.role !== 'provider')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, category, budget, estimate } = body;

    if (!title || !description || !category || !budget || !estimate) {
      return NextResponse.json(
        { error: 'All fields are required: title, description, category, budget, estimate' },
        { status: 400 }
      );
    }

    const ai = getAIClient();
    const prompt = PROMPTS.autoEvaluate(
      title,
      description,
      category,
      budget,
      estimate
    );

    const message = await ai.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    const text =
      message.content[0].type === 'text' ? message.content[0].text : '';

    let result: AutoEvaluation;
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
    console.error('Evaluate API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
