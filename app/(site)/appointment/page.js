import Link from 'next/link';
import { CalendarCheck, Clock, Info, Phone, ShieldCheck } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import BookingWizard from '@/components/booking/BookingWizard';
import { getHolidays, getServiceById, getSettings, getWorkingHours, listDoctors, listDoctorServices, listServices } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'دریافت نوبت آنلاین',
  description:
    'ثبت درخواست نوبت آنلاین در کلینیک هموطن بوکان؛ انتخاب خدمت، پزشک، تاریخ شمسی و ساعت آزاد، سپس دریافت کد پیگیری.',
  alternates: { canonical: '/appointment' },
};

export default async function AppointmentPage({ searchParams }) {
  const params = (await searchParams) || {};
  const [services, doctors, doctorServices, workingHours, holidays, settings] = await Promise.all([
    listServices(),
    listDoctors(),
    listDoctorServices(),
    getWorkingHours(),
    getHolidays(),
    getSettings(),
  ]);

  const requestedService = typeof params.service === 'string' ? await getServiceById(params.service) : null;
  const initialServiceId = requestedService?.is_published ? requestedService.id : '';
  const requestedDoctor = typeof params.doctor === 'string' ? params.doctor : '';
  const initialDoctorId = doctors.some((doctor) => doctor.id === requestedDoctor) ? requestedDoctor : '';

  const closedWeekdays = workingHours
    .filter((row) => row.is_closed)
    .map((row) => Number(row.weekday));
  const closedDates = holidays.filter((row) => row.is_closed).map((row) => row.holiday_date);

  return (
    <>
      <PageHero
        eyebrow="نوبت‌دهی آنلاین"
        title="دریافت نوبت آنلاین"
        description="خدمت، تاریخ و ساعت مورد نظر خود را انتخاب کنید. نوبت پس از ثبت، توسط مسئول پذیرش بررسی و تأیید می‌شود."
        breadcrumb={[{ label: 'نوبت‌دهی' }]}
      >
        <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
          {[
            'انتخاب خدمت',
            'انتخاب پزشک',
            'انتخاب تاریخ شمسی',
            'انتخاب ساعت آزاد',
            'ثبت اطلاعات',
            'دریافت کد پیگیری',
          ].map((step) => (
            <span key={step} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/70">
              {step}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="section bg-mist">
        <div className="container-page">
          {services.length === 0 ? (
            <div className="card p-8 text-center">
              <h2 className="text-base font-extrabold text-brand-950">نوبت‌دهی آنلاین در حال حاضر فعال نیست</h2>
              <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-slate-500">
                خدمتی برای نوبت‌دهی منتشر نشده است. لطفاً برای هماهنگی با پذیرش تماس بگیرید.
              </p>
              <a href={`tel:${settings.phone}`} className="btn-primary mt-5">
                <Phone size={16} aria-hidden />
                تماس با پذیرش
              </a>
            </div>
          ) : (
            <BookingWizard
              services={services}
              doctors={doctors}
              doctorServices={doctorServices}
              closedWeekdays={closedWeekdays}
              closedDates={closedDates}
              maxDaysAhead={Number(settings.booking_max_days_ahead || 45)}
              initialServiceId={initialServiceId}
              initialDoctorId={initialDoctorId}
            />
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Clock,
                title: 'زمان‌بندی واقعی',
                text: 'ساعت‌های آزاد بر اساس ساعات کاری، حضور پزشک و ظرفیت هر بازه محاسبه می‌شود.',
              },
              {
                icon: ShieldCheck,
                title: 'اطلاعات حداقلی',
                text: 'فقط اطلاعات هماهنگی لازم دریافت می‌شود؛ اطلاعات پزشکی حساس پرسیده نمی‌شود.',
              },
              {
                icon: CalendarCheck,
                title: 'تأیید توسط پذیرش',
                text: 'نوبت پس از بررسی پذیرش قطعی می‌شود و وضعیت آن از صفحه پیگیری قابل مشاهده است.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-100 bg-white p-4">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Icon size={17} aria-hidden />
                </span>
                <h3 className="mt-3 text-xs font-bold text-brand-950">{title}</h3>
                <p className="mt-1 text-[11px] leading-6 text-slate-500">{text}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-4 sm:flex-row sm:items-center">
            <p className="inline-flex items-start gap-2 text-[11px] leading-6 text-slate-600">
              <Info size={16} className="mt-0.5 shrink-0 text-brand-600" aria-hidden />
              کد پیگیری خود را نگه دارید؛ برای مشاهده وضعیت به صفحه پیگیری نوبت بروید.
            </p>
            <Link href="/appointment/track" className="btn-outline shrink-0 !py-2 text-xs">
              پیگیری نوبت
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
