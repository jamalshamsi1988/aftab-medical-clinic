/** ترکیب کلاس‌های Tailwind */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/** ساخت اسلاگ سازگار با فارسی */
export function slugify(input) {
  const text = String(input || '').trim().toLowerCase();
  const slug = text
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]+/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || `item-${Date.now().toString(36)}`;
}

/** کد پیگیری غیرقابل حدس (۸ نویسه از الفبای بدون ابهام) */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function generateTrackingCode(length = 8) {
  const bytes = new Uint8Array(length);
  globalThis.crypto.getRandomValues(bytes);
  let out = '';
  for (let i = 0; i < length; i += 1) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  return `AF${out.slice(0, length - 2)}`;
}

export function truncate(text, length = 120) {
  const value = String(text || '');
  return value.length > length ? `${value.slice(0, length - 1)}…` : value;
}

export function escapeCsv(value) {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows) {
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}

export function safeJsonParse(value, fallback = null) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function sortByOrder(a, b) {
  return (a.sort_order ?? 0) - (b.sort_order ?? 0);
}

export function groupBy(items, keyFn) {
  return items.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = acc[key] || [];
    acc[key].push(item);
    return acc;
  }, {});
}

export function unique(values) {
  return Array.from(new Set(values));
}
