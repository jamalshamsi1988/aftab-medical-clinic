/**
 * تست‌های منطق نوبت‌دهی، اعتبارسنجی، کد پیگیری، CSV و محدودیت نرخ.
 * اجرا: npm run test:logic
 */
import assert from 'node:assert/strict';
import { buildDaySlots } from '../lib/appointments/slots.js';
import { appointmentInputSchema, trackSchema } from '../lib/validation.js';
import { generateTrackingCode, slugify, toCsv, truncate } from '../lib/utils.js';
import { rateLimit } from '../lib/rate-limit.js';
import { can, permissionsForRole } from '../lib/permissions.js';
import { weeklyScheduleText } from '../lib/schedule.js';
import { jalaliWeekdayOf, todayISO } from '../lib/jalali.js';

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

/* ---------------------------- داده‌های کمکی ---------------------------- */

const service = { duration_minutes: 20, capacity_per_slot: 1 };
const workingHours = [
  { weekday: 6, is_closed: false, start_time: '09:00', end_time: '12:00', capacity: 1 },
];

/** اولین روز آینده با روز هفته دلخواه */
function nextWeekday(target) {
  for (let offset = 1; offset <= 20; offset += 1) {
    const date = new Date(Date.now() + offset * 86400000);
    const iso = todayISO(date);
    if (jalaliWeekdayOf(iso) === target) return iso;
  }
  throw new Error('روز مناسب پیدا نشد');
}

const saturday = nextWeekday(6);

function slots(overrides = {}) {
  return buildDaySlots({
    dateISO: saturday,
    service,
    workingHours,
    doctorSchedules: [],
    holiday: null,
    blocked: [],
    bookedCounts: {},
    leadHours: 0,
    maxDaysAhead: 45,
    ...overrides,
  });
}

/* --------------------------- تولید بازه‌ها --------------------------- */

test('بازه‌های روز عادی با مدت ۲۰ دقیقه ساخته می‌شوند', () => {
  const result = slots();
  assert.equal(result.isOpen, true);
  assert.equal(result.slots.length, 9);
  assert.equal(result.slots[0].time, '09:00');
  assert.equal(result.slots.at(-1).time, '11:40');
  assert.equal(result.slots[0].remaining, 1);
});

test('روز تعطیل کامل بسته است و عنوان تعطیلی نمایش داده می‌شود', () => {
  const result = slots({ holiday: { is_closed: true, title: 'عید نوروز' } });
  assert.equal(result.isOpen, false);
  assert.equal(result.reason, 'عید نوروز');
  assert.equal(result.slots.length, 0);
});

test('تعطیلی ساعتی بازه‌ها را کوتاه می‌کند', () => {
  const result = slots({
    holiday: { is_closed: false, start_time: '10:00', end_time: '11:00' },
  });
  assert.equal(result.isOpen, true);
  assert.equal(result.slots.length, 6);
  assert.equal(result.slots.some((slot) => slot.time === '10:00'), false);
  assert.equal(result.slots.some((slot) => slot.time === '09:40'), true);
  assert.equal(result.slots.some((slot) => slot.time === '11:00'), true);
});

test('بازه مسدود از فهرست حذف می‌شود', () => {
  const result = slots({
    blocked: [{ blocked_date: saturday, doctor_id: null, start_time: '10:00', end_time: '11:00' }],
  });
  const times = result.slots.map((slot) => slot.time);
  assert.deepEqual(times.filter((time) => time >= '10:00' && time < '11:00'), []);
  assert.equal(times.includes('09:40'), true);
});

test('ظرفیت مصرف‌شده از remaining کم می‌شود', () => {
  const target = slots().slots[1];
  const result = slots({ bookedCounts: { [target.startsAt]: 1 } });
  const found = result.slots.find((slot) => slot.startsAt === target.startsAt);
  assert.equal(found.remaining, 0);
});

test('ظرفیت خدمت و برنامه، حداقلی از هر دو است', () => {
  const result = slots({
    service: { duration_minutes: 30, capacity_per_slot: 3 },
    workingHours: [{ weekday: 6, is_closed: false, start_time: '09:00', end_time: '10:00', capacity: 2 }],
  });
  assert.equal(result.slots.length, 2);
  assert.equal(result.slots[0].remaining, 2);
});

test('پزشک بدون برنامه حضور در آن روز، بسته است', () => {
  const result = slots({
    doctorId: '11111111-1111-4111-8111-111111111111',
    doctorSchedules: [],
  });
  assert.equal(result.isOpen, false);
  assert.match(result.reason, /حضور ندارد|پزشک/);
});

test('ساعات پزشک جای ساعات کلینیک را می‌گیرد', () => {
  const doctorId = '11111111-1111-4111-8111-111111111111';
  const result = slots({
    doctorId,
    doctorSchedules: [
      {
        doctor_id: doctorId,
        weekday: 6,
        start_time: '16:00',
        end_time: '18:00',
        capacity: 1,
        is_active: true,
      },
    ],
  });
  assert.equal(result.isOpen, true);
  assert.equal(result.slots[0].time, '16:00');
  assert.equal(result.slots.length, 6);
});

test('روز تعطیل هفتگی کلینیک بسته است', () => {
  const result = slots({
    workingHours: [{ weekday: 6, is_closed: true, start_time: '09:00', end_time: '12:00' }],
  });
  assert.equal(result.isOpen, false);
});

test('تاریخ گذشته و خارج از بازه مجاز رد می‌شوند', () => {
  const past = slots({ dateISO: '2020-01-01' });
  assert.equal(past.isOpen, false);
  const far = slots({ dateISO: todayISO(new Date(Date.now() + 90 * 86400000)), maxDaysAhead: 45 });
  assert.equal(far.isOpen, false);
});

test('برای امروز، ساعت‌های نزدیک‌تر از فاصله حداقل حذف می‌شوند', () => {
  const now = new Date(`${saturday}T00:00:00+03:30`);
  const result = buildDaySlots({
    dateISO: todayISO(now),
    service: { duration_minutes: 60, capacity_per_slot: 1 },
    workingHours: [
      { weekday: jalaliWeekdayOf(todayISO(now)), is_closed: false, start_time: '00:00', end_time: '23:00', capacity: 1 },
    ],
    bookedCounts: {},
    leadHours: 100,
    maxDaysAhead: 45,
    now,
  });
  assert.equal(result.slots.length, 0);
});

/* ---------------------------- کد پیگیری ---------------------------- */

test('کد پیگیری ۸ نویسه، با پیشوند AF و بدون نویسه‌های ابهام‌برانگیز است', () => {
  for (let i = 0; i < 200; i += 1) {
    const code = generateTrackingCode();
    assert.match(code, /^AF[A-HJ-NP-Z2-9]{6}$/);
  }
});

test('کدهای پیگیری تکراری نیستند', () => {
  const codes = new Set();
  for (let i = 0; i < 2000; i += 1) codes.add(generateTrackingCode());
  assert.equal(codes.size, 2000);
});

/* ------------------------------ CSV ------------------------------ */

test('خروجی CSV نویسه‌های ویژه را درست فرار می‌دهد', () => {
  const csv = toCsv([
    ['نام', 'توضیح'],
    ['احمد', 'شامل, ویرگول'],
    ['سارا', 'شامل "نقل قول"'],
  ]);
  assert.equal(csv.split('\r\n').length, 3);
  assert.match(csv, /"شامل, ویرگول"/);
  assert.match(csv, /"شامل ""نقل قول"""/);
});

/* --------------------------- اعتبارسنجی --------------------------- */

test('ورودی معتبر نوبت پذیرفته می‌شود و تلفن فارسی تبدیل می‌شود', () => {
  const result = appointmentInputSchema.safeParse({
    service_id: '22222222-2222-4222-8222-000000000001',
    doctor_id: null,
    slot_start: '2026-03-22T05:30:00.000Z',
    patient_name: 'زهرا محمدی',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    national_id: '۰۰۱۲۳۴۵۶۷۸',
    notes: 'درخواست صبح',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.phone, '09123456789');
  assert.equal(result.data.national_id, '0012345678');
});

test('تلفن نامعتبر و نام کوتاه رد می‌شوند', () => {
  const badPhone = appointmentInputSchema.safeParse({
    service_id: 'x',
    slot_start: 'y',
    patient_name: 'زهرا محمدی',
    phone: '12345',
  });
  assert.equal(badPhone.success, false);
  assert.ok(badPhone.error.issues.some((issue) => issue.path[0] === 'phone'));

  const shortName = appointmentInputSchema.safeParse({
    service_id: 'x',
    slot_start: 'y',
    patient_name: 'ا',
    phone: '09123456789',
  });
  assert.equal(shortName.success, false);
});

test('کد ملی نامعتبر رد می‌شود', () => {
  const result = appointmentInputSchema.safeParse({
    service_id: 'x',
    slot_start: 'y',
    patient_name: 'زهرا محمدی',
    phone: '09123456789',
    national_id: '123',
  });
  assert.equal(result.success, false);
});

test('شناسه پزشک نامعتبر رد می‌شود', () => {
  const result = appointmentInputSchema.safeParse({
    service_id: 'x',
    slot_start: 'y',
    patient_name: 'زهرا محمدی',
    phone: '09123456789',
    doctor_id: 'not-a-uuid',
  });
  assert.equal(result.success, false);
});

test('اعتبارسنجی پیگیری، کد را بزرگ و بدون فاصله می‌کند', () => {
  const result = trackSchema.safeParse({ tracking_code: ' af12 3456 ', phone: '0912 345 6789' });
  assert.equal(result.success, true);
  assert.equal(result.data.tracking_code, 'AF123456');
  assert.equal(result.data.phone, '09123456789');
});

/* -------------------------- محدودیت نرخ -------------------------- */

test('محدودیت نرخ پس از رسیدن به سقف مسدود می‌کند', () => {
  const key = `test-${Date.now()}-${Math.random()}`;
  const results = [1, 2, 3, 4].map(() => rateLimit(key, { limit: 3, windowMs: 60000 }));
  assert.deepEqual(
    results.map((item) => item.allowed),
    [true, true, true, false],
  );
});

/* ----------------------------- مجوزها ----------------------------- */

test('مجوزهای نقش‌ها طبق سیاست تعریف‌شده است', () => {
  assert.equal(can('receptionist', 'appointments:manage'), true);
  assert.equal(can('receptionist', 'doctors'), false);
  assert.equal(can('content_manager', 'doctors'), true);
  assert.equal(can('content_manager', 'appointments'), false);
  assert.equal(can('super_admin', 'users'), true);
  assert.equal(can(null, 'dashboard'), false);
  assert.equal(permissionsForRole('receptionist').includes('messages'), true);
  assert.equal(permissionsForRole('content_manager').includes('settings'), false);
});

/* ---------------------------- متن‌های کمکی ---------------------------- */

test('اسلاگ فارسی و متن خلاصه برنامه کاری', () => {
  assert.equal(slugify('تصویربرداری پزشکی'), 'تصویربرداری-پزشکی');
  assert.match(slugify(''), /^item-/);
  const text = weeklyScheduleText(
    [
      { doctor_id: 'd1', weekday: 6, start_time: '09:00', end_time: '13:00', is_active: true },
      { doctor_id: 'd1', weekday: 1, start_time: '09:00', end_time: '13:00', is_active: true },
    ],
    'd1',
  );
  assert.match(text, /شنبه/);
  assert.match(text, /۰۹:۰۰/);
  assert.equal(truncate('abcdef', 4), 'abc…');
});

/* -------------------------------- خروجی -------------------------------- */

console.log(`\n${passed} تست موفق، ${failures.length} تست ناموفق`);
if (failures.length) {
  for (const failure of failures) console.error(`- ${failure.name}: ${failure.message}`);
  process.exit(1);
}
