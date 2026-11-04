import { WEEKDAYS } from './jalali';
import { formatClock } from './digits';

export function schedulesForDoctor(schedules, doctorId) {
  return schedules
    .filter((row) => row.doctor_id === doctorId && row.is_active !== false)
    .sort((a, b) => Number(a.weekday) - Number(b.weekday) || String(a.start_time).localeCompare(String(b.start_time)));
}

/** متن خلاصه هفتگی ساعات حضور: «شنبه، دوشنبه ۰۹:۰۰ تا ۱۳:۰۰» */
export function weeklyScheduleText(schedules, doctorId) {
  const rows = schedulesForDoctor(schedules, doctorId);
  if (!rows.length) return 'زمان حضور ثبت نشده است';
  const groups = new Map();
  for (const row of rows) {
    const key = `${row.start_time}-${row.end_time}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(WEEKDAYS[Number(row.weekday)]);
  }
  return Array.from(groups.entries())
    .map(([key, days]) => {
      const [start, end] = key.split('-');
      return `${days.join('، ')} — ${formatClock(start)} تا ${formatClock(end)}`;
    })
    .join(' | ');
}

export function activeDaysText(schedules, doctorId) {
  const rows = schedulesForDoctor(schedules, doctorId);
  if (!rows.length) return '—';
  const unique = Array.from(new Set(rows.map((row) => WEEKDAYS[Number(row.weekday)])));
  return unique.join('، ');
}

export function workingHoursSummary(workingHours) {
  if (!workingHours?.length) return [];
  return workingHours
    .slice()
    .sort((a, b) => Number(a.weekday) - Number(b.weekday))
    .map((row) => ({
      weekday: WEEKDAYS[Number(row.weekday)],
      isClosed: Boolean(row.is_closed),
      text: row.is_closed ? 'تعطیل' : `${formatClock(row.start_time)} تا ${formatClock(row.end_time)}`,
    }));
}
