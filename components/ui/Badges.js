import { Info, ShieldCheck } from 'lucide-react';
import { APPOINTMENT_STATUS, SAMPLE_BADGE_TEXT } from '@/lib/constants';

const TONES = {
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
  sky: 'bg-sky-50 text-sky-700 border-sky-200',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  teal: 'bg-tealish-50 text-tealish-700 border-tealish-200',
  sun: 'bg-sun-50 text-sun-700 border-sun-200',
};

export function Pill({ children, tone = 'brand', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
        TONES[tone] || TONES.brand
      } ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className = '' }) {
  const meta = APPOINTMENT_STATUS[status] || APPOINTMENT_STATUS.pending;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        TONES[meta.tone] || TONES.slate
      } ${className}`}
    >
      {meta.label}
    </span>
  );
}

export function SampleBadge({ text = SAMPLE_BADGE_TEXT, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-800 ${className}`}
      title="این اطلاعات نمونه است و متعلق به شخص یا مرکز واقعی نیست"
    >
      <Info size={12} aria-hidden />
      {text}
    </span>
  );
}

export function VerifiedBadge({ children = 'تأییدشده توسط مدیریت', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-tealish-200 bg-tealish-50 px-2.5 py-1 text-[10px] font-semibold text-tealish-700 ${className}`}
    >
      <ShieldCheck size={12} aria-hidden />
      {children}
    </span>
  );
}
