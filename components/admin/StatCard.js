import Link from 'next/link';

const TONES = {
  brand: 'bg-brand-50 text-brand-700',
  teal: 'bg-tealish-50 text-tealish-700',
  amber: 'bg-amber-50 text-amber-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  rose: 'bg-rose-50 text-rose-700',
  sky: 'bg-sky-50 text-sky-700',
  slate: 'bg-slate-100 text-slate-600',
};

export default function StatCard({ icon: Icon, label, value, hint, tone = 'brand', href }) {
  const content = (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-card">
      <div>
        <p className="text-[11px] text-slate-500">{label}</p>
        <p className="mt-1.5 text-xl font-extrabold text-brand-950">{value}</p>
        {hint && <p className="mt-1 text-[10px] text-slate-400">{hint}</p>}
      </div>
      <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONES[tone] || TONES.brand}`}>
        {Icon ? <Icon size={19} aria-hidden /> : null}
      </span>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    );
  }
  return content;
}
