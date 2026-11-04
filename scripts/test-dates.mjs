/**
 * تست‌های تاریخ شمسی، منطقه زمانی تهران و قالب‌بندی اعداد.
 * اجرا: npm run test:dates
 */
import assert from 'node:assert/strict';
import {
  addMinutesToTime,
  dateISOToJalali,
  daysFromToday,
  formatJalaliDate,
  formatJalaliDateTime,
  formatJalaliTime,
  jalaliMonthDays,
  jalaliToDateISO,
  jalaliWeekdayOf,
  minutesToTime,
  tehranDateTimeToISO,
  timeToMinutes,
  todayISO,
} from '../lib/jalali.js';
import { formatClock, formatNumber, formatPhoneFa, formatPrice, toEnDigits, toFaDigits } from '../lib/digits.js';

let passed = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (error) {
    failures.push({ name, message: error.message });
    console.log(`✗ ${name} — ${error.message}`);
  }
}

/* ------------------------------ منطقه زمانی ------------------------------ */

test('todayISO در نیمه‌شب تهران به روز بعد می‌رود', () => {
  assert.equal(todayISO(new Date('2026-03-21T20:30:00Z')), '2026-03-22');
});

test('todayISO پیش از نیمه‌شب تهران همان روز است', () => {
  assert.equal(todayISO(new Date('2026-03-21T20:00:00Z')), '2026-03-21');
});

test('tehranDateTimeToISO ساعت تهران را درست به UTC تبدیل می‌کند', () => {
  assert.equal(tehranDateTimeToISO('2026-03-21', '09:00'), '2026-03-21T05:30:00.000Z');
  assert.equal(tehranDateTimeToISO('2026-03-21', '23:30'), '2026-03-21T20:00:00.000Z');
});

test('tehranDateTimeToISO برای تاریخ خالی مقدار خالی برمی‌گرداند', () => {
  assert.equal(tehranDateTimeToISO('', '09:00'), '');
});

test('formatJalaliTime ساعت تهران را با اعداد فارسی نشان می‌دهد', () => {
  assert.equal(formatJalaliTime('2026-03-21T05:30:00.000Z'), '۰۹:۰۰');
  assert.equal(formatJalaliTime('2026-03-21T20:00:00.000Z'), '۲۳:۳۰');
});

/* ----------------------------- تبدیل تاریخ ----------------------------- */

test('نوروز ۱۴۰۵ برابر ۲۱ مارس ۲۰۲۶ است', () => {
  assert.equal(jalaliToDateISO(1405, 1, 1), '2026-03-21');
  assert.deepEqual(dateISOToJalali('2026-03-21'), { jy: 1405, jm: 1, jd: 1 });
});

test('نوروز ۱۴۰۴ برابر ۲۱ مارس ۲۰۲۵ است', () => {
  assert.equal(jalaliToDateISO(1404, 1, 1), '2025-03-21');
});

test('طول ماه‌های شمسی در سال کبیسه و عادی درست است', () => {
  assert.equal(jalaliMonthDays(1403, 12), 30);
  assert.equal(jalaliMonthDays(1404, 12), 29);
  assert.equal(jalaliMonthDays(1404, 1), 31);
  assert.equal(jalaliMonthDays(1404, 7), 30);
});

test('تبدیل رفت و برگشت برای همه روزهای ۱۳۹۸ تا ۱۴۱۰', () => {
  for (let jy = 1398; jy <= 1410; jy += 1) {
    for (let jm = 1; jm <= 12; jm += 1) {
      const last = jalaliMonthDays(jy, jm);
      for (let jd = 1; jd <= last; jd += 1) {
        const iso = jalaliToDateISO(jy, jm, jd);
        assert.match(iso, /^\d{4}-\d{2}-\d{2}$/, `تاریخ ${jy}/${jm}/${jd} تبدیل نشد`);
        const back = dateISOToJalali(iso);
        assert.deepEqual(back, { jy, jm, jd }, `برگشت ${jy}/${jm}/${jd} نادرست است`);
      }
    }
  }
});

test('تاریخ نامعتبر شمسی مقدار خالی می‌دهد', () => {
  assert.equal(jalaliToDateISO(1404, 13, 1), '');
  assert.equal(jalaliToDateISO(1403, 12, 31), '');
  assert.equal(dateISOToJalali(''), null);
});

test('روز هفته شمسی درست محاسبه می‌شود (شنبه = ۶)', () => {
  assert.equal(jalaliWeekdayOf('2026-03-21'), 6);
  assert.equal(jalaliWeekdayOf('2026-03-22'), 0);
});

test('قالب‌بندی تاریخ فارسی بدون سال و با روز هفته', () => {
  assert.equal(formatJalaliDate('2026-03-21'), '۱ فروردین ۱۴۰۵');
  assert.equal(formatJalaliDate('2026-04-10'), '۲۱ فروردین ۱۴۰۵');
  assert.equal(formatJalaliDate('2026-03-21', { withYear: false }), '۱ فروردین');
  assert.equal(formatJalaliDate('2026-03-21', { withWeekday: true }), 'شنبه، ۱ فروردین ۱۴۰۵');
  assert.equal(formatJalaliDate(''), '');
});

test('قالب‌بندی تاریخ از شیء Date به وقت تهران', () => {
  assert.equal(formatJalaliDate(new Date('2026-03-21T09:00:00+03:30')), '۱ فروردین ۱۴۰۵');
  assert.match(formatJalaliDateTime('2026-03-21T05:30:00.000Z'), /^شنبه، ۱ فروردین ۱۴۰۵ — ساعت ۰۹:۰۰$/);
});

test('فاصله روزها و تاریخ گذشته', () => {
  assert.equal(daysFromToday(todayISO()), 0);
  assert.equal(daysFromToday('2020-01-01') < 0, true);
});

/* -------------------------------- ساعت‌ها -------------------------------- */

test('جمع و تبدیل دقیقه‌ها', () => {
  assert.equal(addMinutesToTime('09:45', 30), '10:15');
  assert.equal(addMinutesToTime('23:50', 20), '00:10');
  assert.equal(timeToMinutes('10:15'), 615);
  assert.equal(minutesToTime(615), '10:15');
  assert.equal(formatClock('09:05'), '۰۹:۰۵');
});

/* --------------------------------- اعداد --------------------------------- */

test('تبدیل اعداد فارسی و انگلیسی', () => {
  assert.equal(toFaDigits('1404'), '۱۴۰۴');
  assert.equal(toEnDigits('۰۹۱۲۳۴۵۶۷۸۹'), '09123456789');
  assert.equal(toFaDigits(1234567), '۱۲۳۴۵۶۷');
});

test('قالب‌بندی شماره تماس، قیمت و عدد', () => {
  assert.equal(formatPhoneFa('09123456789'), '۰۹۱۲۳۴۵۶۷۸۹');
  assert.equal(formatPrice(250000), '۲۵۰٬۰۰۰ تومان');
  assert.equal(formatPrice(0), 'تماس بگیرید');
  assert.equal(formatNumber(1500), '۱٬۵۰۰');
});

/* -------------------------------- خروجی -------------------------------- */

console.log(`\n${passed} تست موفق، ${failures.length} تست ناموفق`);
if (failures.length) {
  for (const failure of failures) console.error(`- ${failure.name}: ${failure.message}`);
  process.exit(1);
}
