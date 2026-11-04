import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from '../env';

function assertConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('اتصال Supabase تنظیم نشده است. متغیرهای محیطی را بررسی کنید.');
  }
}

/** کلاینت مبتنی بر نشست کاربر (کوکی) — برای پنل مدیریت */
export async function createSessionClient() {
  assertConfigured();
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // در Server Component نوشتن کوکی مجاز نیست؛ نشست توسط مسیرهای مجاز تازه‌سازی می‌شود.
        }
      },
    },
  });
}

/** کلاینت عمومی (anon) — فقط خواندن داده‌های منتشرشده */
export function createAnonClient() {
  assertConfigured();
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
