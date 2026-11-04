'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  JALALI_MONTHS,
  WEEKDAYS_SHORT,
  addJalaliMonths,
  daysFromToday,
  jalaliMonthGrid,
  jalaliWeekdayOf,
  todayISO,
  todayJalali,
} from '@/lib/jalali';
import { toFaDigits } from '@/lib/digits';

export default function JalaliCalendar({
  value,
  onChange,
  closedWeekdays = [],
  closedDates = [],
  maxDaysAhead = 45,
}) {
  const today = todayJalali();
  const selected = value ? value : '';
  const [view, setView] = useState(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [gy, gm, gd] = value.split('-').map(Number);
      const { jy, jm } = todayJalali(new Date(Date.UTC(gy, gm - 1, gd)));
      return { jy, jm };
    }
    return { jy: today.jy, jm: today.jm };
  });

  const weeks = useMemo(() => jalaliMonthGrid(view.jy, view.jm), [view]);
  const todayISOValue = todayISO();
  const monthIndex = view.jy * 12 + (view.jm - 1);
  const todayIndex = today.jy * 12 + (today.jm - 1);
  const maxIndex = todayIndex + Math.ceil(Number(maxDaysAhead || 45) / 30);

  const canGoPrev = monthIndex > todayIndex;
  const canGoNext = monthIndex < maxIndex;

  const isDisabled = (dateISO) => {
    const diff = daysFromToday(dateISO);
    if (diff < 0 || diff > Number(maxDaysAhead || 45)) return true;
    if (closedWeekdays.includes(jalaliWeekdayOf(dateISO))) return true;
    if (closedDates.includes(dateISO)) return true;
    return false;
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setView(addJalaliMonths(view.jy, view.jm, 1))}
          disabled={!canGoNext}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40"
          aria-label="ماه بعد"
        >
          <ChevronLeft size={16} />
        </button>
        <p className="text-sm font-bold text-brand-950">
          {JALALI_MONTHS[view.jm - 1]} {toFaDigits(view.jy)}
        </p>
        <button
          type="button"
          onClick={() => setView(addJalaliMonths(view.jy, view.jm, -1))}
          disabled={!canGoPrev}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40"
          aria-label="ماه قبل"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400">
        {WEEKDAYS_SHORT.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>

      <div className="grid gap-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 gap-1">
            {week.map((cell, cellIndex) => {
              if (!cell) return <span key={`empty-${weekIndex}-${cellIndex}`} />;
              const disabled = isDisabled(cell.dateISO);
              const isSelected = selected === cell.dateISO;
              const isToday = cell.dateISO === todayISOValue;
              return (
                <button
                  key={cell.dateISO}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(cell.dateISO)}
                  aria-pressed={isSelected}
                  aria-label={`${toFaDigits(cell.jd)} ${JALALI_MONTHS[view.jm - 1]}`}
                  className={`aspect-square rounded-lg text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-brand-800 text-white shadow-soft'
                      : disabled
                        ? 'cursor-not-allowed text-slate-300'
                        : 'text-slate-700 hover:bg-brand-50 hover:text-brand-900'
                  } ${isToday && !isSelected ? 'ring-1 ring-inset ring-tealish-300' : ''}`}
                >
                  {toFaDigits(cell.jd)}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <p className="mt-3 text-[10px] leading-5 text-slate-400">
        روزهای غیرفعال شامل تعطیلات، روزهای تعطیل کلینیک و تاریخ‌های خارج از بازه مجاز رزرو است.
      </p>
    </div>
  );
}
