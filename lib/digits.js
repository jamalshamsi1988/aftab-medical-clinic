const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** تبدیل ارقام لاتین به ارقام فارسی */
export function toFaDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** تبدیل ارقام فارسی/عربی به لاتین (برای ذخیره‌سازی و اعتبارسنجی) */
export function toEnDigits(input) {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, '.');
}

/** نمایش عدد با جداکننده هزارگان و ارقام فارسی */
export function formatNumber(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return toFaDigits(value || '');
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 }).format(n);
}

/** نمایش قیمت؛ در صورت نبود مقدار، متن جایگزین نمایش داده می‌شود */
export function formatPrice(value, unit = 'تومان') {
  if (value === null || value === undefined || value === '' || Number(value) <= 0) {
    return 'تماس بگیرید';
  }
  return `${formatNumber(value)} ${unit}`;
}

/** نمایش ساعت به صورت ۰۹:۳۰ */
export function formatClock(time) {
  if (!time) return '';
  return toFaDigits(String(time).slice(0, 5));
}

/** تاریخ و ساعت شمسی از یک مقدار ISO (۰۹:۳۰ — ۱۴ آبان ۱۴۰۵) */
export function formatPhoneFa(phone) {
  return toFaDigits(phone || '');
}
