import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, CalendarCheck, Clock, Hash, Stethoscope, UserRound } from 'lucide-react';
import PrintButton from '@/components/admin/PrintButton';
import { requireStaff } from '@/lib/auth';
import { getStaffDb } from '@/lib/db';
import { formatJalaliDate, formatJalaliTime } from '@/lib/jalali';
import { formatPhoneFa, toFaDigits } from '@/lib/digits';
import { APPOINTMENT_STATUS, SOURCE_LABELS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export default async function AdminReceiptPage({ params }) {
  await requireStaff('appointments');
  const { id } = await params;

  const db = await getStaffDb();
  const rows = await db.select('appointments', { match: { id } });
  const appointment = rows[0];
  if (!appointment) notFound();

  const [services, doctors] = await Promise.all([
    db.select('services', { columns: 'id, title', match: { id: appointment.service_id } }),
    appointment.doctor_id
      ? db.select('doctors', { columns: 'id, full_name, title_prefix', match: { id: appointment.doctor_id } })
      : Promise.resolve([]),
  ]);

  const service = services[0];
  const doctor = doctors[0];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href="/admin/appointments" className="btn-ghost !py-2 text-xs">
          <ArrowRight size={15} aria-hidden />
          بازگشت به نوبت‌ها
        </Link>
        <PrintButton />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <img src="/images/logo.svg" alt="" width={40} height={40} className="h-10 w-10 rounded-xl" />
            <div>
              <p className="text-sm font-extrabold text-brand-950">کلینیک هموطن</p>
              <p className="text-[9px] tracking-[0.2em] text-slate-400">HAMVATAN MEDICAL CLINIC</p>
            </div>
          </div>
          <div className="text-end">
            <p className="text-[10px] text-slate-400">رسید نوبت</p>
            <p className="font-mono text-sm font-extrabold tracking-widest text-brand-900">
              {appointment.tracking_code}
            </p>
          </div>
        </div>

        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <Stethoscope size={13} aria-hidden /> خدمت
            </dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">{service?.title || '—'}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">پزشک</dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">
              {doctor ? `${doctor.title_prefix || 'دکتر'} ${doctor.full_name}` : 'بدون پزشک مشخص'}
            </dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <CalendarCheck size={13} aria-hidden /> تاریخ
            </dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">
              {formatJalaliDate(appointment.slot_start, { withWeekday: true })}
            </dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <Clock size={13} aria-hidden /> ساعت
            </dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">{formatJalaliTime(appointment.slot_start)}</dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <UserRound size={13} aria-hidden /> مراجعه‌کننده
            </dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">{appointment.patient_name}</dd>
          </div>
          <div>
            <dt className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <Hash size={13} aria-hidden /> تماس
            </dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900" dir="ltr">
              {formatPhoneFa(appointment.phone)}
            </dd>
          </div>
          {appointment.national_id && (
            <div>
              <dt className="text-[11px] text-slate-500">کد ملی</dt>
              <dd className="mt-1 text-xs font-semibold text-brand-900" dir="ltr">
                {toFaDigits(appointment.national_id)}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-[11px] text-slate-500">وضعیت</dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">
              {APPOINTMENT_STATUS[appointment.status]?.label || appointment.status}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">منبع ثبت</dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">
              {SOURCE_LABELS[appointment.source] || appointment.source}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-slate-500">تاریخ ثبت درخواست</dt>
            <dd className="mt-1 text-xs font-semibold text-brand-900">{formatJalaliDate(appointment.created_at)}</dd>
          </div>
        </dl>

        {appointment.notes && (
          <div className="mt-5 rounded-xl bg-slate-50 p-3 text-[11px] leading-6 text-slate-600">
            <p className="font-semibold text-slate-700">توضیحات مراجعه‌کننده</p>
            <p className="mt-1 whitespace-pre-line">{appointment.notes}</p>
          </div>
        )}

        {appointment.staff_note && (
          <div className="mt-3 rounded-xl bg-amber-50 p-3 text-[11px] leading-6 text-amber-800">
            <p className="font-semibold">یادداشت داخلی پذیرش</p>
            <p className="mt-1 whitespace-pre-line">{appointment.staff_note}</p>
          </div>
        )}

        <p className="mt-6 border-t border-slate-100 pt-4 text-[10px] leading-6 text-slate-400">
          این رسید سند تأیید مالی نیست. وضعیت نوبت ممکن است تا زمان مراجعه تغییر کند.
        </p>
      </div>
    </div>
  );
}
