import { NextRequest, NextResponse } from 'next/server';
import { getAIClient, PROMPTS } from '@/lib/ai/client';

export async function POST(request: NextRequest) {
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
