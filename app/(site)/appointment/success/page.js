'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarCheck, CheckCircle2, Clock, Hash, Printer, Search, Stethoscope, UserRound } from 'lucide-react';
import { formatJalaliDate, formatJalaliTime } from '@/lib/jalali';
import { formatPhoneFa } from '@/lib/digits';

export default function AppointmentSuccessPage() {
  const [receipt, setReceipt] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('hamvatan:lastReceipt');
      if (raw) setReceipt(JSON.parse(raw));
    } catch {
      setReceipt(null);
    }
    setLoaded(true);
  }, []);

  if (!loaded) {
    return (
      <div className="section container-page">
        <div className="skeleton mx-auto h-80 max-w-2xl" />
      </div>
    );
  }

  if (!receipt) {
    return (
      <section className="section bg-mist">
        <div className="container-page max-w-xl">
          <div className="card p-8 text-center">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Search size={24} aria-hidden />
            </span>
            <h1 className="mt-4 text-base font-extrabold text-brand-950">رسید نوبت در دسترس نیست</h1>
            <p className="mt-2 text-xs leading-6 text-slate-500">
              رسید فقط در همان جلسه مرورگر نمایش داده می‌شود. برای مشاهده وضعیت، از صفحه پیگیری نوبت با کد پیگیری و
              شماره موبایل خود استفاده کنید.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Link href="/appointment/track" className="btn-primary !py-2 text-xs">
                پیگیری نوبت
              </Link>
              <Link href="/appointment" className="btn-outline !py-2 text-xs">
                ثبت نوبت جدید
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section bg-mist">
      <div className="container-page max-w-3xl">
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-tealish-200 bg-tealish-50 p-4 no-print">
          <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-tealish-600" aria-hidden />
          <div>
            <h1 className="text-sm font-extrabold text-tealish-900">درخواست نوبت شما ثبت شد</h1>
            <p className="mt-1 text-[11px] leading-6 text-tealish-800">
              وضعیت فعلی: «در انتظار تأیید». پس از بررسی مسئول پذیرش، وضعیت نوبت به «تأیید شده» تغییر می‌کند.
            </p>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-white px-5 py-4">
            <div className="flex items-center gap-2">
              <img src="/images/logo.svg" alt="" width={36} height={36} className="h-9 w-9 rounded-xl" />
              <div>
                <p className="text-xs font-extrabold text-brand-950">کلینیک هموطن</p>
                <p className="text-[9px] tracking-[0.2em] text-slate-400">HAMVATAN MEDICAL CLINIC</p>
              </div>
            </div>
            <div className="text-end">
              <p className="text-[10px] text-slate-400">رسید درخواست نوبت</p>
              <p className="mt-0.5 font-mono text-sm font-extrabold tracking-widest text-brand-900">
                {receipt.tracking_code}
              </p>
            </div>
          </div>

          <dl className="grid gap-5 px-5 py-6 sm:grid-cols-2">
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Stethoscope size={13} aria-hidden /> خدمت
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">{receipt.service_title || '—'}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate-500">پزشک</dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">{receipt.doctor_name || 'بدون پزشک مشخص'}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <CalendarCheck size={13} aria-hidden /> تاریخ
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">
                {formatJalaliDate(receipt.slot_start, { withWeekday: true })}
              </dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Clock size={13} aria-hidden /> ساعت
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">{formatJalaliTime(receipt.slot_start)}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <UserRound size={13} aria-hidden /> نام مراجعه‌کننده
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900">{receipt.patient_name}</dd>
            </div>
            <div>
              <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                <Hash size={13} aria-hidden /> شماره تماس
              </dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900" dir="ltr">
                {formatPhoneFa(receipt.phone)}
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-[10px] leading-6 text-slate-500">
            این رسید تأیید نهایی نوبت نیست. لطفاً در زمان مقرر با در دست داشتن کارت ملی و مدارک مرتبط مراجعه کنید.
            برای پیگیری وضعیت، کد پیگیری و شماره موبایل خود را در صفحه پیگیری نوبت وارد کنید.
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 no-print">
          <button type="button" onClick={() => window.print()} className="btn-primary !py-2 text-xs">
            <Printer size={15} aria-hidden />
            چاپ رسید
          </button>
          <Link href="/appointment/track" className="btn-outline !py-2 text-xs">
            پیگیری وضعیت نوبت
          </Link>
          <Link href="/" className="btn-ghost !py-2 text-xs">
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </section>
  );
}
