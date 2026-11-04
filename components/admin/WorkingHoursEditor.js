'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { WEEKDAYS } from '@/lib/jalali';

function normalize(rows) {
  return Array.from({ length: 7 }, (_, weekday) => {
    const found = (rows || []).find((row) => Number(row.weekday) === weekday);
    return {
      weekday,
      is_closed: found ? Boolean(found.is_closed) : weekday === 5,
      start_time: found?.start_time?.slice(0, 5) || '08:00',
      end_time: found?.end_time?.slice(0, 5) || '20:00',
      note: found?.note || '',
    };
  });
}

export default function WorkingHoursEditor({ rows = [], saveAction }) {
  const router = useRouter();
  const [days, setDays] = useState(() => normalize(rows));
  const [pending, startTransition] = useTransition();

  const update = (weekday, patch) => {
    setDays((prev) => prev.map((row) => (row.weekday === weekday ? { ...row, ...patch } : row)));
  };

  const save = () => {
    startTransition(async () => {
      try {
        const result = await saveAction(days);
        if (!result?.ok) {
          toast.error(result?.message || 'ذخیره انجام نشد.');
          return;
        }
        toast.success(result.message || 'ساعات کاری ذخیره شد.');
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error('ذخیره ساعات کاری انجام نشد.');
      }
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold text-brand-950">ساعات کاری کلینیک</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            این ساعات، مبنای تولید بازه‌های نوبت‌دهی برای خدماتی است که نیاز به پزشک مشخص ندارند.
          </p>
        </div>
        <button type="button" onClick={save} disabled={pending} className="btn-primary !py-2 text-xs">
          {pending ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Save size={14} aria-hidden />}
          ذخیره ساعات کاری
        </button>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[36rem] text-right text-xs">
          <thead className="bg-slate-50 text-[11px] text-slate-500">
            <tr>
              <th className="px-3 py-2 font-medium">روز</th>
              <th className="px-3 py-2 font-medium">وضعیت</th>
              <th className="px-3 py-2 font-medium">شروع</th>
              <th className="px-3 py-2 font-medium">پایان</th>
              <th className="px-3 py-2 font-medium">یادداشت</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {days.map((row) => (
              <tr key={row.weekday}>
                <td className="px-3 py-2 font-medium text-slate-700">{WEEKDAYS[row.weekday]}</td>
                <td className="px-3 py-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[11px]">
                    <input
                      type="checkbox"
                      checked={!row.is_closed}
                      onChange={(event) => update(row.weekday, { is_closed: !event.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-brand-700"
                    />
                    {row.is_closed ? 'تعطیل' : 'باز'}
                  </label>
                </td>
                <td className="px-3 py-2">
                  <input
                    type="time"
                    dir="ltr"
                    disabled={row.is_closed}
                    value={row.start_time}
                    onChange={(event) => update(row.weekday, { start_time: event.target.value })}
                    className="input !w-28 !py-1.5 text-xs disabled:bg-slate-50 disabled:text-slate-400"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="time"
                    dir="ltr"
                    disabled={row.is_closed}
                    value={row.end_time}
                    onChange={(event) => update(row.weekday, { end_time: event.target.value })}
                    className="input !w-28 !py-1.5 text-xs disabled:bg-slate-50 disabled:text-slate-400"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    value={row.note}
                    onChange={(event) => update(row.weekday, { note: event.target.value })}
                    placeholder="اختیاری"
                    className="input !py-1.5 text-xs"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
