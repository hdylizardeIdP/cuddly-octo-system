import { NextRequest, NextResponse } from 'next/server';
import { getAIClient, PROMPTS } from '@/lib/ai/client';
import { rateLimit, getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  // Rate limit: 20 requests per minute per IP
  const ip = getClientIp(request);
  const limit = rateLimit(`ai-chat:${ip}`, { maxRequests: 20, windowMs: 60_000 });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again shortly.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const { message, projectContext, conversationHistory } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const ai = getAIClient();
    const prompt = PROMPTS.assistantChat(
      projectContext || '',
      message,
      conversationHistory || ''
    );

    const aiMessage = await ai.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    });

    const text =
      aiMessage.content[0].type === 'text' ? aiMessage.content[0].text : '';

    return NextResponse.json({ reply: text }, { status: 200 });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
