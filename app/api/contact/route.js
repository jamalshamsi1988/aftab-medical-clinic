import { contactSchema, fieldErrors } from '@/lib/validation';
import { getPublicDb } from '@/lib/db';
import { getClientIp, isSameOrigin, jsonError, jsonOk } from '@/lib/http';
import { rateLimit } from '@/lib/rate-limit';
import { toEnDigits } from '@/lib/digits';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return jsonError('درخواست از منبع نامعتبر رد شد.', 403);
  }

  const limited = rateLimit(`contact:${getClientIp(request)}`, { limit: 5, windowMs: 10 * 60_000 });
  if (!limited.allowed) {
    return jsonError('تعداد پیام‌های ارسالی زیاد است. کمی بعد دوباره تلاش کنید.', 429);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError('داده‌های ارسال‌شده معتبر نیست.', 400);
  }

  const parsed = contactSchema.safeParse({
    ...body,
    phone: toEnDigits(body?.phone || ''),
  });
  if (!parsed.success) {
    return jsonError('اطلاعات واردشده را بررسی کنید.', 422, { errors: fieldErrors(parsed.error) });
  }

  try {
    const db = await getPublicDb();
    await db.insert('contact_messages', {
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'new',
    });
    return jsonOk({ message: 'پیام شما ثبت شد. در اولین فرصت با شما تماس می‌گیریم.' });
  } catch (error) {
    console.error('[contact]', error.message);
    return jsonError('ثبت پیام انجام نشد. لطفاً با شماره کلینیک تماس بگیرید.', 500);
  }
}
