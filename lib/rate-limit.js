/**
 * محدودکننده نرخ درخواست در حافظه‌ی هر نمونه سرور.
 * برای استقرار چندنمونه‌ای، محدودیت لبه‌ای/WAF نیز توصیه می‌شود.
 */
const buckets = new Map();

export function rateLimit(key, { limit = 10, windowMs = 60000 } = {}) {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || now - entry.start >= windowMs) {
    buckets.set(key, { start: now, count: 1 });
    return { allowed: true, remaining: limit - 1 };
  }
  entry.count += 1;
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (now - v.start > windowMs * 2) buckets.delete(k);
    }
  }
  return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
}

export function clientKey(request, suffix = '') {
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0].trim() || request.headers.get('x-real-ip') || 'local';
  return `${ip}:${suffix}`;
}
