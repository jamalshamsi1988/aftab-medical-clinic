import Link from 'next/link';
import { CalendarCheck, Stethoscope, Users } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import DoctorCard from '@/components/site/DoctorCard';
import EmptyState from '@/components/ui/EmptyState';
import { getSettings, listDoctors, listDoctorSchedules, listDoctorServices, listServices } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'پزشکان',
  description:
    'فهرست پزشکان کلینیک هموطن بوکان، تخصص، روزها و ساعات حضور و امکان دریافت نوبت آنلاین.',
  alternates: { canonical: '/doctors' },
};

export default async function DoctorsPage() {
  const [doctors, schedules, doctorServices, services, settings] = await Promise.all([
    listDoctors(),
    listDoctorSchedules(),
    listDoctorServices(),
    listServices(),
    getSettings(),
  ]);

  const servicesById = new Map(services.map((service) => [service.id, service]));
  const servicesByDoctor = new Map();
  for (const link of doctorServices) {
    const service = servicesById.get(link.service_id);
    if (!service) continue;
    if (!servicesByDoctor.has(link.doctor_id)) servicesByDoctor.set(link.doctor_id, []);
    servicesByDoctor.get(link.doctor_id).push(service);
  }

  const specialties = Array.from(new Set(doctors.map((doctor) => doctor.specialty))).filter(Boolean);

  return (
    <>
      <PageHero
        eyebrow="پزشکان"
        title="پزشکان و زمان حضور"
        description="در این صفحه پزشکان منتشرشده و برنامه حضور هفتگی آن‌ها نمایش داده می‌شود. برای هر پزشک می‌توانید نوبت ثبت کنید."
        breadcrumb={[{ label: 'پزشکان' }]}
      >
        {specialties.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {specialties.map((specialty) => (
              <span
                key={specialty}
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-white/70"
              >
                {specialty}
              </span>
            ))}
          </div>
        )}
      </PageHero>

      <section className="section bg-mist">
        <div className="container-page">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              {doctors.length > 0
                ? `${doctors.length} پزشک برای نمایش در دسترس است.`
                : 'در حال حاضر پزشکی برای نمایش منتشر نشده است.'}
            </p>
            <Link href="/appointment" className="btn-primary !py-2 text-xs">
              <CalendarCheck size={15} aria-hidden />
              دریافت نوبت آنلاین
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                schedules={schedules}
                services={servicesByDoctor.get(doctor.id) || []}
              />
            ))}
          </div>

          {doctors.length === 0 && (
            <EmptyState
              icon={Users}
              title="فهرست پزشکان در حال تکمیل است"
              description="اطلاعات پزشکان این مرکز پس از ثبت توسط مدیر کل و تأیید انتشار، در این صفحه نمایش داده می‌شود. برای هماهنگی نوبت می‌توانید تماس بگیرید."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Link href="/appointment" className="btn-primary !py-2 text-xs">
                    ثبت درخواست نوبت
                  </Link>
                  <a href={`tel:${settings.phone}`} className="btn-outline !py-2 text-xs">
                    تماس با پذیرش
                  </a>
                </div>
              }
            />
          )}

          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] leading-6 text-amber-800">
            توجه: اطلاعات و تصاویر پزشکان نمونه (دارای برچسب «اطلاعات نمونه - غیرواقعی») صرفاً برای آزمون
            سامانه است و در نسخه عمومی/تولیدی نمایش داده نمی‌شود.
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="container-page flex flex-col items-center gap-4 rounded-3xl border border-slate-100 bg-slate-50/60 p-8 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-card">
            <Stethoscope size={22} aria-hidden />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-brand-950">پزشک مورد نظر خود را پیدا نکردید؟</h2>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              با پذیرش تماس بگیرید تا در صورت امکان، هماهنگی لازم انجام شود.
            </p>
          </div>
          <Link href="/contact" className="btn-outline !py-2 text-xs">
            تماس با کلینیک
          </Link>
        </div>
      </section>
    </>
  );
}
