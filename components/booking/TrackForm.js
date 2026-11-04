'use client';

import { useState } from 'react';
import { CalendarClock, Loader2, Search, Stethoscope } from 'lucide-react';
import { StatusBadge } from '@/components/ui/Badges';
import { trackSchema, fieldErrors } from '@/lib/validation';
import { toEnDigits } from '@/lib/digits';
import { formatJalaliDateTime, formatJalaliDate } from '@/lib/jalali';
import { APPOINTMENT_STATUS } from '@/lib/constants';

export default function TrackForm() {
  const [form, setForm] = useState({ tracking_code: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    setMessage('');
    const parsed = trackSchema.safeParse({ ...form, phone: toEnDigits(form.phone) });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/appointments/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setResult(null);
        setMessage(data.message || 'اطلاعات نوبت یافت نشد.');
        return;
      }
      setResult(data);
    } catch {
      setMessage('ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="card p-5 sm:p-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tracking_code" className="label">
              کد پیگیری
            </label>
            <input
              id="tracking_code"
              className="input text-start"
              dir="ltr"
              placeholder="AFXXXXXX"
              value={form.tracking_code}
              onChange={(event) => setForm({ ...form, tracking_code: event.target.value.toUpperCase() })}
              aria-invalid={Boolean(errors.tracking_code)}
            />
            {errors.tracking_code && <p className="error-text">{errors.tracking_code}</p>}
          </div>
          <div>
            <label htmlFor="track_phone" className="label">
              شماره موبایل ثبت‌شده
            </label>
            <input
              id="track_phone"
              className="input text-start"
              dir="ltr"
              placeholder="09xxxxxxxxx"
              inputMode="tel"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <p className="error-text">{errors.phone}</p>}
          </div>
        </div>

        {message && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{message}</p>
        )}

        <button type="submit" disabled={loading} className="btn-primary mt-5 w-full sm:w-auto">
          {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Search size={16} aria-hidden />}
          {loading ? 'در حال بررسی…' : 'مشاهده وضعیت نوبت'}
        </button>
      </form>

      {result?.appointment && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
            <div>
              <p className="text-[11px] text-slate-500">کد پیگیری</p>
              <p className="mt-0.5 font-mono text-sm font-bold tracking-widest text-brand-900">
                {result.appointment.tracking_code}
              </p>
            </div>
            <StatusBadge status={result.appointment.status} />
          </div>

          <dl className="grid gap-4 px-5 py-5 sm:grid-cols-2">
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Stethoscope size={13} aria-hidden /> خدمت / پزشک
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">
                {result.appointment.service_title || '—'}
                {result.appointment.doctor_name ? ` / ${result.appointment.doctor_name}` : ''}
              </dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <CalendarClock size={13} aria-hidden /> زمان نوبت
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">
                {formatJalaliDateTime(result.appointment.slot_start)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">نام مراجعه‌کننده</dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">{result.appointment.patient_name}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">تاریخ ثبت درخواست</dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">
                {formatJalaliDate(result.appointment.created_at)}
              </dd>
            </div>
          </dl>

          {Array.isArray(result.history) && result.history.length > 0 && (
            <div className="border-t border-slate-100 px-5 py-5">
              <h2 className="text-xs font-bold text-slate-700">روند تغییر وضعیت</h2>
              <ol className="mt-3 space-y-3">
                {result.history.map((item, index) => (
                  <li key={`${item.to_status}-${index}`} className="flex items-start gap-3">
                    <span className="mt-1 inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-tealish-400" aria-hidden />
                    <div>
                      <p className="text-[11px] font-semibold text-slate-700">
                        {APPOINTMENT_STATUS[item.to_status]?.label || item.to_status}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-400">{formatJalaliDateTime(item.created_at)}</p>
                      {item.note && <p className="mt-0.5 text-[10px] text-slate-500">{item.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="border-t border-slate-100 bg-brand-50/50 px-5 py-4 text-[11px] leading-6 text-brand-900">
            اطلاعات پزشکی و یادداشت‌های داخلی در این صفحه نمایش داده نمی‌شود. برای تغییر زمان یا لغو، با پذیرش
            تماس بگیرید.
          </div>
        </div>
      )}
    </div>
  );
}
