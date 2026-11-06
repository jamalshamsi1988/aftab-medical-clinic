import {
  addMinutesToTime,
  daysFromToday,
  jalaliWeekdayOf,
  tehranDateTimeToISO,
  timeToMinutes,
  todayISO,
} from "../jalali";

export const SLOT_CLOSE_REASONS = {
  holiday: "کلینیک در این روز تعطیل است",
  doctor_off: "پزشک در این روز حضور ندارد",
  closed_day: "این روز در برنامه کاری کلینیک تعطیل است",
  out_of_range: "این تاریخ در بازه مجاز رزرو نیست",
  past: "این تاریخ گذشته است",
  no_hours: "برنامه کاری برای این روز ثبت نشده است",
};

/**
 * ساخت بازه‌های زمانی یک روز بر اساس برنامه کاری، حضور پزشک،
 * تعطیلات، مسدودی‌ها و ظرفیت باقی‌مانده.
 * این تابع خالص است تا در تست‌ها بدون پایگاه داده قابل استفاده باشد.
 */
export function buildDaySlots({
  dateISO,
  service,
  doctorId = null,
  workingHours = [],
  doctorSchedules = [],
  holiday = null,
  blocked = [],
  bookedCounts = {},
  leadHours = 2,
  maxDaysAhead = 45,
  now = new Date(),
}) {
  if (!dateISO || !service) {
    return { isOpen: false, reason: SLOT_CLOSE_REASONS.no_hours, slots: [] };
  }
  if (daysFromToday(dateISO) < 0) {
    return { isOpen: false, reason: SLOT_CLOSE_REASONS.past, slots: [] };
  }
  if (daysFromToday(dateISO) > Number(maxDaysAhead)) {
    return {
      isOpen: false,
      reason: SLOT_CLOSE_REASONS.out_of_range,
      slots: [],
    };
  }
  if (holiday && holiday.is_closed) {
    return {
      isOpen: false,
      reason: holiday.title || SLOT_CLOSE_REASONS.holiday,
      slots: [],
    };
  }

  const weekday = jalaliWeekdayOf(dateISO);
  let ranges = [];

  if (doctorId) {
    const schedules = doctorSchedules.filter(
      (row) =>
        row.doctor_id === doctorId &&
        Number(row.weekday) === weekday &&
        row.is_active !== false,
    );
    ranges = schedules.map((row) => ({
      start: row.start_time,
      end: row.end_time,
      capacity: Number(row.capacity) || 0,
    }));
    if (!ranges.length) {
      return {
        isOpen: false,
        reason: SLOT_CLOSE_REASONS.doctor_off,
        slots: [],
      };
    }
  } else {
    const day = workingHours.find((row) => Number(row.weekday) === weekday);
    if (!day)
      return { isOpen: false, reason: SLOT_CLOSE_REASONS.no_hours, slots: [] };
    if (day.is_closed)
      return {
        isOpen: false,
        reason: SLOT_CLOSE_REASONS.closed_day,
        slots: [],
      };
    ranges = [
      {
        start: day.start_time,
        end: day.end_time,
        capacity: Number(day.capacity) || 0,
      },
    ];
  }

  // تعطیلی ساعتی یعنی بسته بودن کلینیک در آن بازه، نه باز بودن فقط همان بازه.
  const partialClosure =
    holiday && !holiday.is_closed && holiday.start_time && holiday.end_time
      ? {
          start: timeToMinutes(holiday.start_time),
          end: timeToMinutes(holiday.end_time),
        }
      : null;

  const duration = Math.max(5, Number(service.duration_minutes) || 15);
  const serviceCapacity = Math.max(1, Number(service.capacity_per_slot) || 1);
  const earliest = new Date(now.getTime() + Number(leadHours || 0) * 3600000);
  const today = todayISO(now);
  const blockedForDay = blocked.filter(
    (row) =>
      row.blocked_date === dateISO &&
      (!row.doctor_id || !doctorId || row.doctor_id === doctorId),
  );

  const slots = [];
  for (const range of ranges) {
    const rangeStart = timeToMinutes(range.start);
    const rangeEnd = timeToMinutes(range.end);
    if (!(rangeEnd > rangeStart)) continue;
    const capacity = Math.max(
      1,
      Math.min(range.capacity || serviceCapacity, serviceCapacity),
    );
    for (
      let cursor = rangeStart;
      cursor + duration <= rangeEnd;
      cursor += duration
    ) {
      const time = `${String(Math.floor(cursor / 60)).padStart(2, "0")}:${String(cursor % 60).padStart(2, "0")}`;
      const startsAt = tehranDateTimeToISO(dateISO, time);
      if (!startsAt) continue;
      if (dateISO === today && new Date(startsAt) < earliest) continue;
      if (
        partialClosure &&
        cursor < partialClosure.end &&
        cursor + duration > partialClosure.start
      ) {
        continue;
      }
      const isBlocked = blockedForDay.some((row) => {
        const start = timeToMinutes(row.start_time);
        const end = timeToMinutes(row.end_time);
        return cursor >= start && cursor < end;
      });
      if (isBlocked) continue;
      // مقایسه با کلید یکسان‌سازی‌شده تا تفاوت فرمت ISO (Z / +00:00 / میلی‌ثانیه) باعث نادیده‌گرفتن رزرو نشود
      const startsAtKey = new Date(startsAt).toISOString();
      const used = Number(
        bookedCounts[startsAtKey] || bookedCounts[startsAt] || 0,
      );
      slots.push({
        time,
        startsAt,
        endsAt: tehranDateTimeToISO(dateISO, addMinutesToTime(time, duration)),
        remaining: Math.max(0, capacity - used),
        capacity,
      });
    }
  }

  return { isOpen: true, reason: "", slots };
}

/** ظرفیت و برنامه یک روز مشخص برای یک خدمت (و پزشک) */
export async function getDayAvailability({
  serviceId,
  doctorId = null,
  dateISO,
}) {
  // ایمپورت تنبل تا منطق خالص buildDaySlots بدون لایه داده/سرور قابل تست باشد.
  const {
    getBlockedSlots,
    getBookedSlotCounts,
    getHolidays,
    getSettings,
    getServiceById,
    listDoctorSchedules,
    getWorkingHours,
  } = await import("../data");

  const service = await getServiceById(serviceId);
  if (!service || !service.is_published) {
    return {
      isOpen: false,
      reason: "خدمت انتخاب‌شده در دسترس نیست",
      slots: [],
    };
  }
  if (service.requires_doctor && !doctorId) {
    return {
      isOpen: false,
      reason: "برای این خدمت انتخاب پزشک الزامی است",
      slots: [],
    };
  }

  const [
    workingHours,
    doctorSchedules,
    holidays,
    blocked,
    settings,
    bookedCounts,
  ] = await Promise.all([
    getWorkingHours(),
    listDoctorSchedules(),
    getHolidays(),
    getBlockedSlots(),
    getSettings(),
    getBookedSlotCounts({ serviceId, doctorId, dateISO }),
  ]);

  const holiday = holidays.find((row) => row.holiday_date === dateISO) || null;

  return buildDaySlots({
    dateISO,
    service,
    doctorId,
    workingHours,
    doctorSchedules,
    holiday,
    blocked,
    bookedCounts,
    leadHours: Number(settings.booking_lead_hours || 2),
    maxDaysAhead: Number(settings.booking_max_days_ahead || 45),
  });
}
