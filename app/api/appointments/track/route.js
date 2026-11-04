import { trackSchema, fieldErrors } from '@/lib/validation';
import { trackAppointment } from '@/lib/appointments/track';
import { getClientIp, isSameOrigin, jsonError, jsonOk } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { toEnDigits } from '@/lib/digits';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return jsonError('درخواست از منبع نامعتبر رد شد.', 403);
  }

  const limited = rateLimit(`track:${getClientIp(request)}`, { limit: 20, windowMs: 10 * 60_000 });
  if (!limited.allowed) {
    return jsonError('تعداد تلاش‌ها زیاد است. کمی بعد دوباره تلاش کنید.', 429);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError('داده‌های ارسال‌شده معتبر نیست.', 400);
  }

  const parsed = trackSchema.safeParse({
    ...body,
    phone: toEnDigits(body?.phone || ''),
  });

  if (!parsed.success) {
    return jsonError('اطلاعات واردشده را بررسی کنید.', 422, { errors: fieldErrors(parsed.error) });
  }

  const result = await trackAppointment(parsed.data);
  if (!result.ok) {
    return jsonError(result.message, 404);
  }

  return jsonOk({ appointment: result.appointment, history: result.history });
}
