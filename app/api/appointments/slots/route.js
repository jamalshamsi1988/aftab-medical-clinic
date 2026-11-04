import { getDayAvailability } from '@/lib/appointments/slots';
import { getClientIp, jsonError, jsonOk } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get('service_id') || '';
  const doctorId = searchParams.get('doctor_id') || null;
  const dateISO = searchParams.get('date') || '';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) {
    return jsonError('تاریخ نامعتبر است.', 400);
  }

  const limit = rateLimit(`slots:${getClientIp(request)}`, { limit: 90, windowMs: 60_000 });
  if (!limit.allowed) {
    return jsonError('تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.', 429);
  }

  try {
    const availability = await getDayAvailability({ serviceId, doctorId, dateISO });
    return jsonOk({
      isOpen: availability.isOpen,
      reason: availability.reason || '',
      slots: availability.slots.map((slot) => ({
        time: slot.time,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        remaining: slot.remaining,
      })),
    });
  } catch (error) {
    console.error('[slots]', error.message);
    return jsonError('دریافت ساعت‌های آزاد انجام نشد. لطفاً دوباره تلاش کنید.', 500);
  }
}
