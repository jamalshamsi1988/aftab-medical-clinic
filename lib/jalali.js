import { toJalaali, toGregorian, jalaaliMonthLength, isValidJalaaliDate } from 'jalaali-js';
import { toFaDigits } from './digits';

export const TEHRAN_TZ = 'Asia/Tehran';
/** ایران از سال ۱۴۰۱ ساعت تابستانی ندارد؛ اختلاف ثابت +۰۳:۳۰ */
export const TEHRAN_OFFSET = '+03:30';

export const JALALI_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

/** روزهای هفته بر اساس خروجی Date.getDay() (۰=یکشنبه ... ۶=شنبه) */
export const WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
export const WEEKDAYS_SHORT = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
/** ترتیب نمایش هفته ایرانی: شنبه تا جمعه */
export const PERSIAN_WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

function pad(n) {
  return String(n).padStart(2, '0');
}

function asDate(input) {
  if (input instanceof Date) return input;
  if (typeof input === 'number') return new Date(input);
  return new Date(input);
}

/** اجزای تاریخ میلادی در منطقه زمانی تهران */
export function tehranParts(input = new Date()) {
  const date = asDate(input);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TEHRAN_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return {
    gy: Number(get('year')),
    gm: Number(get('month')),
    gd: Number(get('day')),
    hour: Number(get('hour') === '24' ? '0' : get('hour')),
    minute: Number(get('minute')),
  };
}

/** تاریخ امروز تهران به شکل YYYY-MM-DD میلادی */
export function todayISO(input = new Date()) {
  const p = tehranParts(input);
  if (!p) return '';
  return `${p.gy}-${pad(p.gm)}-${pad(p.gd)}`;
}

/** تبدیل YYYY-MM-DD میلادی به شمسی */
export function dateISOToJalali(dateISO) {
  if (!dateISO) return null;
  const [gy, gm, gd] = String(dateISO).split('-').map(Number);
  if (!gy || !gm || !gd) return null;
  const { jy, jm, jd } = toJalaali(gy, gm, gd);
  return { jy, jm, jd };
}

/** تبدیل شمسی به YYYY-MM-DD میلادی */
export function jalaliToDateISO(jy, jm, jd) {
  if (!isValidJalaaliDate(jy, jm, jd)) return '';
  const { gy, gm, gd } = toGregorian(jy, jm, jd);
  return `${gy}-${pad(gm)}-${pad(gd)}`;
}

/** شمسی امروز */
export function todayJalali(input = new Date()) {
  return dateISOToJalali(todayISO(input));
}

export function jalaliMonthDays(jy, jm) {
  return jalaaliMonthLength(jy, jm);
}

export function jalaliWeekdayOf(dateISO) {
  const [gy, gm, gd] = String(dateISO).split('-').map(Number);
  return new Date(Date.UTC(gy, gm - 1, gd)).getUTCDay();
}

/** ماتریس تقویم یک ماه شمسی؛ هر خانه {dateISO, jd} یا null */
export function jalaliMonthGrid(jy, jm) {
  const length = jalaaliMonthLength(jy, jm);
  const firstISO = jalaliToDateISO(jy, jm, 1);
  const firstWeekday = jalaliWeekdayOf(firstISO);
  const lead = (firstWeekday + 1) % 7; // شنبه = ۰
  const cells = [];
  for (let i = 0; i < lead; i += 1) cells.push(null);
  for (let d = 1; d <= length; d += 1) {
    cells.push({ jd: d, dateISO: jalaliToDateISO(jy, jm, d) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function addJalaliMonths(jy, jm, delta) {
  let total = (jy * 12 + (jm - 1)) + delta;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return { jy: year, jm: month };
}

/** اعداد فارسی یک تاریخ شمسی: ۱۴ آبان ۱۴۰۵ */
export function formatJalaliDate(input, { withWeekday = false, withYear = true, short = false } = {}) {
  if (!input) return '';
  let parts;
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    parts = dateISOToJalali(input);
    const weekday = jalaliWeekdayOf(input);
    var wd = WEEKDAYS[weekday];
  } else {
    const p = tehranParts(input);
    if (!p) return '';
    parts = dateISOToJalali(`${p.gy}-${pad(p.gm)}-${pad(p.gd)}`);
    wd = WEEKDAYS[new Date(Date.UTC(p.gy, p.gm - 1, p.gd)).getUTCDay()];
  }
  if (!parts) return '';
  const monthName = short ? JALALI_MONTHS[parts.jm - 1].slice(0, 4) : JALALI_MONTHS[parts.jm - 1];
  const base = `${toFaDigits(parts.jd)} ${monthName}${withYear ? ` ${toFaDigits(parts.jy)}` : ''}`;
  return withWeekday ? `${wd}، ${base}` : base;
}

/** ساعت تهران از یک مقدار ISO: ۰۹:۳۰ */
export function formatJalaliTime(input) {
  if (!input) return '';
  const p = tehranParts(input);
  if (!p) return '';
  return toFaDigits(`${pad(p.hour)}:${pad(p.minute)}`);
}

export function formatJalaliDateTime(input, options = {}) {
  if (!input) return '';
  return `${formatJalaliDate(input, { withWeekday: true, ...options })} — ساعت ${formatJalaliTime(input)}`;
}

/** ساخت ISO از تاریخ میلادی (YYYY-MM-DD) و ساعت تهران (HH:MM) */
export function tehranDateTimeToISO(dateISO, time) {
  const t = String(time || '00:00').slice(0, 5);
  const iso = `${dateISO}T${t}:00${TEHRAN_OFFSET}`;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

/** افزودن دقیقه به یک ساعت HH:MM */
export function addMinutesToTime(time, minutes) {
  const [h, m] = String(time).split(':').map(Number);
  const total = h * 60 + m + Number(minutes || 0);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${pad(hh)}:${pad(mm)}`;
}

export function timeToMinutes(time) {
  const [h, m] = String(time || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(minutes) {
  const m = Math.max(0, Number(minutes) || 0);
  return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
}

/** فاصله روزها نسبت به امروز (شمسی) */
export function daysFromToday(dateISO) {
  const today = todayISO();
  const a = new Date(`${today}T00:00:00Z`).getTime();
  const b = new Date(`${dateISO}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86400000);
}

export function isPastDate(dateISO) {
  return daysFromToday(dateISO) < 0;
}
