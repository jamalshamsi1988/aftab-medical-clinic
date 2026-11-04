'use client';

import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import JalaliCalendar from '@/components/booking/JalaliCalendar';
import { formatJalaliDate } from '@/lib/jalali';

export default function JalaliDateInput({ value, onChange, placeholder = 'انتخاب تاریخ', clearable = false }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="input flex flex-1 items-center justify-between text-start"
          aria-expanded={open}
        >
          <span className={value ? 'text-ink' : 'text-slate-400'}>{value ? formatJalaliDate(value) : placeholder}</span>
          <CalendarDays size={16} className="text-slate-400" aria-hidden />
        </button>
        {clearable && value && (
          <button type="button" onClick={() => onChange('')} className="btn-ghost !px-2 text-xs">
            پاک کردن
          </button>
        )}
      </div>

      {open && (
        <>
          <button
            type="button"
            aria-label="بستن تقویم"
            className="fixed inset-0 z-20 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div className="absolute z-30 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-lift">
            <JalaliCalendar
              value={value}
              onChange={(next) => {
                onChange(next);
                setOpen(false);
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}
