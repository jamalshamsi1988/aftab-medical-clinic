import { getStaffSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import { STORAGE_BUCKETS } from '@/lib/constants';
import { uploadPublicImage, MAX_IMAGE_BYTES } from '@/lib/storage';
import { jsonError, jsonOk } from '@/lib/http';

export const dynamic = 'force-dynamic';

const ALLOWED_BUCKETS = new Set(Object.values(STORAGE_BUCKETS));

export async function POST(request) {
  const session = await getStaffSession();
  if (!session) return jsonError('برای بارگذاری تصویر باید وارد شوید.', 401);

  const allowed = ['content', 'gallery', 'doctors', 'services', 'equipment'];
  if (!allowed.some((permission) => can(session.role, permission, session.permissions))) {
    return jsonError('مجوز بارگذاری تصویر را ندارید.', 403);
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError('فرم بارگذاری نامعتبر است.', 400);
  }

  const file = formData.get('file');
  const bucket = String(formData.get('bucket') || STORAGE_BUCKETS.public);
  if (!ALLOWED_BUCKETS.has(bucket)) return jsonError('باکت نامعتبر است.', 400);
  if (file && typeof file !== 'string' && file.size > MAX_IMAGE_BYTES) {
    return jsonError('حجم تصویر باید کمتر از ۵ مگابایت باشد.', 413);
  }

  const result = await uploadPublicImage(file, bucket);
  if (!result.ok) return jsonError(result.message, result.status || 400);
  return jsonOk({ url: result.url });
}
