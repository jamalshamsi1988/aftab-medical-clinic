import { isSupabaseConfigured } from './env';
import { createSessionClient } from './supabase/server';

const ALLOWED = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function isAllowedImage(type) {
  return Boolean(ALLOWED[type]);
}

/**
 * بارگذاری تصویر عمومی در Supabase Storage با نشست کارمند (RLS اعمال می‌شود).
 * در حالت پیش‌نمایش، آپلود غیرفعال است و باید آدرس تصویر وارد شود.
 */
export async function uploadPublicImage(file, bucket) {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      status: 501,
      message: 'در حالت پیش‌نمایش، آپلود فایل غیرفعال است. آدرس تصویر را وارد کنید یا Supabase را تنظیم کنید.',
    };
  }
  if (!file || typeof file === 'string') {
    return { ok: false, status: 400, message: 'فایلی انتخاب نشده است.' };
  }
  if (!isAllowedImage(file.type)) {
    return { ok: false, status: 415, message: 'فقط تصویر PNG، JPEG، WebP یا SVG مجاز است.' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, status: 413, message: 'حجم تصویر باید کمتر از ۵ مگابایت باشد.' };
  }

  const supabase = await createSessionClient();
  const ext = ALLOWED[file.type];
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `${new Date().getFullYear()}/${name}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from(bucket).upload(path, buffer, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });

  if (error) {
    console.error('[storage]', error.message);
    return { ok: false, status: 500, message: `بارگذاری تصویر انجام نشد: ${error.message}` };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(path);

  return { ok: true, url: publicUrl };
}
