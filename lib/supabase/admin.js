import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL } from '../env';

/**
 * کلاینت با کلید Service Role.
 * فقط در سمت سرور و برای عملیات مدیریتی محدود (ساخت حساب کارکنان) استفاده می‌شود.
 * هرگز در کامپوننت کلاینت وارد نشود.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SUPABASE_URL || !key) {
    throw new Error('کلید Service Role تنظیم نشده است.');
  }
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'X-Client-Info': 'hamvatan-clinic-server' } },
  });
}
