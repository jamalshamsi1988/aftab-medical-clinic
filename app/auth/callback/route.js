import { NextResponse } from 'next/server';

import { SITE_URL, isSupabaseConfigured } from '@/lib/env';
import { createSessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * بازگشت از لینک ایمیل Supabase (بازیابی گذرواژه یا ورود با لینک).
 * دو حالت پشتیبانی می‌شود:
 *  - code: جریان PKCE که کلاینت سرور ایجاد کرده است.
 *  - token_hash + type: حالت جایگزین verifyOtp.
 * فقط مسیرهای داخلی پنل به‌عنوان مقصد پذیرفته می‌شوند تا از بازکردن ریدایرکت باز استفاده نشود.
 */
/** مقصد هدایت‌ها از دامنه تأییدشده سایت ساخته می‌شود تا Host درخواست تأثیری نداشته باشد. */
function absolute(path, requestUrl) {
  const base = SITE_URL || new URL(requestUrl).origin;
  return new URL(path, base);
}

function safeNext(value) {
  if (!value || typeof value !== 'string') return '/admin';
  if (!value.startsWith('/') || value.startsWith('//')) return '/admin';
  if (!value.startsWith('/admin')) return '/admin';
  return value;
}

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type') || 'recovery';
  const next = safeNext(url.searchParams.get('next'));

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(absolute('/admin/login?reset=unavailable', request.url));
  }

  const supabase = await createSessionClient();
  let ok = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) console.error('[auth callback] exchangeCodeForSession:', error.message);
    ok = !error;
  } else if (tokenHash) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (error) console.error('[auth callback] verifyOtp:', error.message);
    ok = !error;
  }

  if (!ok) {
    return NextResponse.redirect(absolute('/admin/forgot-password?error=invalid-link', request.url));
  }

  return NextResponse.redirect(absolute(next, request.url));
}
