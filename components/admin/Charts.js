import { toFaDigits } from '@/lib/digits';

const BAR_COLORS = {
  amber: 'bg-amber-400',
  emerald: 'bg-emerald-400',
  rose: 'bg-rose-400',
  sky: 'bg-sky-400',
  slate: 'bg-slate-400',
};

export function WeeklyBars({ data = [] }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <div className="flex h-52 items-end gap-2">
      {data.map((item) => (
        <div key={item.dateISO} className="flex h-full flex-1 flex-col justify-end gap-1.5">
          <span className="text-center text-[10px] font-bold text-slate-500">{toFaDigits(item.value)}</span>
          <div
            className="mx-auto w-full rounded-t-lg bg-gradient-to-t from-brand-700 via-brand-500 to-tealish-400"
            style={{ height: `${Math.max(3, Math.round((item.value / max) * 72))}%` }}
            role="presentation"
          />
          <span className="whitespace-nowrap text-center text-[9px] text-slate-400">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function StatusBreakdown({ items = [] }) {
  const total = Math.max(1, items.reduce((sum, item) => sum + item.value, 0));
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.key}>
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-600">{item.label}</span>
            <span className="text-slate-400">
              {toFaDigits(item.value)} ({toFaDigits(Math.round((item.value / total) * 100))}٪)
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full ${BAR_COLORS[item.tone] || BAR_COLORS.sky}`}
              style={{ width: `${Math.max(item.value ? 3 : 0, Math.round((item.value / total) * 100))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TopServices({ items = [] }) {
  if (!items.length) {
    return <p className="py-6 text-center text-[11px] text-slate-400">داده‌ای برای نمایش نیست.</p>;
  }
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-3">
          <span className="w-32 shrink-0 truncate text-[11px] text-slate-600">{item.label}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-tealish-400" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
          <span className="w-6 text-end text-[10px] font-bold text-slate-500">{toFaDigits(item.value)}</span>
        </li>
      ))}
    </ul>
  );
}
