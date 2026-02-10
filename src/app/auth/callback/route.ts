import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const rawNext = searchParams.get('next');

  let nextPath = '/dashboard';
  if (rawNext) {
    const isAbsoluteUrl =
      rawNext.startsWith('http://') || rawNext.startsWith('https://') || rawNext.startsWith('//');
    if (!isAbsoluteUrl) {
      nextPath = rawNext.startsWith('/') ? rawNext : `/${rawNext}`;
    }
  }

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const redirectUrl = new URL(nextPath, origin);
      return NextResponse.redirect(redirectUrl);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
