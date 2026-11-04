import Link from 'next/link';
import {
  CalendarCheck,
  CalendarDays,
  CheckCheck,
  Clock3,
  FileText,
  Mail,
  Stethoscope,
  UsersRound,
  XCircle,
} from 'lucide-react';
import StatCard from '@/components/admin/StatCard';
import { StatusBreakdown, TopServices, WeeklyBars } from '@/components/admin/Charts';
import { StatusBadge } from '@/components/ui/Badges';
import { requireStaff } from '@/lib/auth';
import {
  listAppointmentsAdmin,
  listDoctorsAdmin,
  listServicesAdmin,
  listContactMessages,
  listAuditLogs,
} from '@/lib/data';
import { APPOINTMENT_STATUS, APPOINTMENT_STATUS_KEYS } from '@/lib/constants';
import { formatJalaliDate, formatJalaliTime, todayISO } from '@/lib/jalali';
import { formatPhoneFa, toFaDigits } from '@/lib/digits';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await requireStaff('dashboard');
  const [appointments, services, doctors, messages, logs] = await Promise.all([
    listAppointmentsAdmin(),
    listServicesAdmin(),
    listDoctorsAdmin(),
    session.role === 'super_admin' || (session.permissions || []).includes('messages') ? listContactMessages() : [],
    session.role === 'super_admin' ? listAuditLogs(6) : [],
  ]);

  const today = todayISO();
  const dateOf = (appointment) => todayISO(new Date(appointment.slot_start));
  const countBy = (status) => appointments.filter((appointment) => appointment.status === status).length;

  const todays = appointments.filter((appointment) => dateOf(appointment) === today);
  const activeDoctors = doctors.filter((doctor) => doctor.is_published && !doctor.deleted_at).length;
  const activeServices = services.filter((service) => service.is_published).length;
  const newMessages = messages.filter((message) => message.status === 'new').length;

  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.now() - (6 - index) * 86400000);
    const dateISO = todayISO(date);
    return {
      dateISO,
      label: formatJalaliDate(dateISO, { withYear: false }),
      value: appointments.filter((appointment) => dateOf(appointment) === dateISO).length,
    };
  });

  const statusItems = APPOINTMENT_STATUS_KEYS.map((key) => ({
    key,
    label: APPOINTMENT_STATUS[key].label,
    tone: APPOINTMENT_STATUS[key].tone,
    value: countBy(key),
  }));

  const serviceCounts = new Map();
  for (const appointment of appointments) {
    serviceCounts.set(appointment.service_id, (serviceCounts.get(appointment.service_id) || 0) + 1);
  }
  const topServices = Array.from(serviceCounts.entries())
    .map(([id, value]) => ({
      label: services.find((service) => service.id === id)?.title || 'خدمت حذف‌شده',
      value,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  const pendingRecent = appointments
    .filter((appointment) => appointment.status === 'pending')
    .slice(0, 5);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-brand-950">داشبورد</h1>
          <p className="mt-1 text-xs text-slate-500">
            خوش آمدید {session.actorName} — امروز {formatJalaliDate(today, { withWeekday: true })}
          </p>
        </div>
        <Link href="/admin/appointments" className="btn-outline !py-2 text-xs">
          <CalendarDays size={15} aria-hidden />
          مدیریت نوبت‌ها
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={CalendarDays} label="کل نوبت‌ها" value={toFaDigits(appointments.length)} hint="همه نوبت‌های ثبت‌شده" />
        <StatCard
          icon={CalendarCheck}
          label="نوبت‌های امروز"
          value={toFaDigits(todays.length)}
          hint={formatJalaliDate(today)}
          tone="teal"
        />
        <StatCard
          icon={Clock3}
          label="در انتظار تأیید"
          value={toFaDigits(countBy('pending'))}
          hint="نیازمند بررسی پذیرش"
          tone="amber"
          href="/admin/appointments"
        />
        <StatCard
          icon={CheckCheck}
          label="تأییدشده"
          value={toFaDigits(countBy('confirmed'))}
          hint="آماده مراجعه"
          tone="emerald"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Stethoscope} label="پزشکان فعال" value={toFaDigits(activeDoctors)} hint="منتشرشده در سایت" />
        <StatCard icon={FileText} label="خدمات فعال" value={toFaDigits(activeServices)} hint="قابل نوبت‌دهی" />
        <StatCard
          icon={XCircle}
          label="لغوشده"
          value={toFaDigits(countBy('cancelled'))}
          hint="نوبت‌های لغوشده"
          tone="rose"
        />
        <StatCard
          icon={Mail}
          label="پیام‌های جدید"
          value={toFaDigits(newMessages)}
          hint="فرم تماس"
          tone="sky"
          href={session.role === 'super_admin' || (session.permissions || []).includes('messages') ? '/admin/messages' : undefined}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h2 className="text-sm font-extrabold text-brand-950">نوبت‌های ۷ روز گذشته</h2>
          <p className="mt-1 text-[11px] text-slate-500">بر اساس تاریخ نوبت (تقویم شمسی)</p>
          <div className="mt-4">
            <WeeklyBars data={weekly} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-extrabold text-brand-950">توزیع وضعیت نوبت‌ها</h2>
          <div className="mt-4">
            <StatusBreakdown items={statusItems} />
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-extrabold text-brand-950">خدمات پرتقاضا</h2>
          <div className="mt-4">
            <TopServices items={topServices} />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-extrabold text-brand-950">نوبت‌های در انتظار تأیید</h2>
            <Link href="/admin/appointments" className="text-[11px] font-semibold text-brand-700 hover:underline">
              مشاهده همه
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-right text-xs">
              <thead className="bg-slate-50 text-[11px] text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-medium">کد</th>
                  <th className="px-4 py-2.5 font-medium">مراجعه‌کننده</th>
                  <th className="px-4 py-2.5 font-medium">زمان</th>
                  <th className="px-4 py-2.5 font-medium">وضعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingRecent.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="px-4 py-2.5 font-mono text-[10px] font-bold text-brand-900">{appointment.tracking_code}</td>
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-slate-700">{appointment.patient_name}</p>
                      <p className="text-[10px] text-slate-400">{formatPhoneFa(appointment.phone)}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-[11px] text-slate-500">
                      {formatJalaliDate(appointment.slot_start)} — {formatJalaliTime(appointment.slot_start)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={appointment.status} />
                    </td>
                  </tr>
                ))}
                {pendingRecent.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                      نوبت در انتظار تأییدی وجود ندارد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {logs.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-950">
            <UsersRound size={16} aria-hidden />
            آخرین فعالیت‌های مدیریتی
          </h2>
          <ul className="mt-3 divide-y divide-slate-100 text-[11px]">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="text-slate-600">{log.action}</span>
                <span className="text-slate-400">
                  {log.actor_name || 'سیستم'} — {formatJalaliDate(log.created_at)} {formatJalaliTime(log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
