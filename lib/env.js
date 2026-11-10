export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

/**
 * وقتی متغیرهای Supabase تنظیم شده باشند، برنامه از پایگاه داده واقعی استفاده می‌کند.
 * در غیر این صورت «حالت پیش‌نمایش» فعال می‌شود که داده‌های نمونه را در حافظه نگه می‌دارد.
 */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
export const isDemoMode = !isSupabaseConfigured;

export const SITE_URL = (process.env.NEXT_PUBLIC_CLINIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

export const CLINIC = {
  name: 'کلینیک هموطن',
  nameEn: 'HAMVATAN MEDICAL CLINIC',
  city: 'بوکان',
  province: 'آذربایجان غربی',
  country: 'IR',
};

export const DEMO_CREDENTIALS = {
  email: process.env.DEMO_ADMIN_EMAIL || 'admin@hamvatan.local',
  password: process.env.DEMO_ADMIN_PASSWORD || 'Hamvatan@1404',
};
