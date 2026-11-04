import { appointmentInputSchema, fieldErrors } from '@/lib/validation';
import { createAppointmentRequest } from '@/lib/appointments/create';
import { BOOKING_ERRORS } from '@/lib/appointments/errors';
import { getClientIp, isSameOrigin, jsonError, jsonOk } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { toEnDigits } from '@/lib/digits';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return jsonError('درخواست از منبع نامعتبر رد شد.', 403);
  }

  const ip = getClientIp(request);
  const limited = rateLimit(`booking:${ip}`, { limit: 8, windowMs: 10 * 60_000 });
  if (!limited.allowed) {
    return jsonError(BOOKING_ERRORS.RATE_LIMITED, 429, { code: 'RATE_LIMITED' });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError('داده‌های ارسال‌شده معتبر نیست.', 400);
  }

  const parsed = appointmentInputSchema.safeParse({
    ...body,
    phone: toEnDigits(body?.phone || ''),
    national_id: toEnDigits(body?.national_id || ''),
  });

  if (!parsed.success) {
    return jsonError('اطلاعات واردشده را بررسی کنید.', 422, { errors: fieldErrors(parsed.error) });
  }

  const result = await createAppointmentRequest(parsed.data);
  if (!result.ok) {
    const status = result.code === 'SLOT_FULL' || result.code === 'DUPLICATE' ? 409 : 400;
    return jsonError(result.message, status, { code: result.code });
  }

  return jsonOk({ appointment: result.appointment });
}
