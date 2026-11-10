import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarCheck, Clock, GraduationCap, Phone, Stethoscope } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import SmartImage from '@/components/site/SmartImage';
import { SampleBadge } from '@/components/ui/Badges';
import {
  getDoctorBySlug,
  getSettings,
  listDoctorSchedules,
  listDoctorServices,
  listDoctors,
  listServices,
} from '@/lib/data';
import { schedulesForDoctor } from '@/lib/schedule';
import { WEEKDAYS } from '@/lib/jalali';
import { formatClock } from '@/lib/digits';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);
  if (!doctor) return { title: 'پزشک یافت نشد' };
  return {
    title: `${doctor.title_prefix || 'دکتر'} ${doctor.full_name} — ${doctor.specialty}`,
    description: doctor.bio?.slice(0, 150) || `پروفایل ${doctor.full_name}، متخصص ${doctor.specialty} در کلینیک هموطن بوکان.`,
    alternates: { canonical: `/doctors/${doctor.slug}` },
  };
}

export default async function DoctorProfilePage({ params }) {
  const { slug } = await params;
  const [doctor, schedules, doctorServices, services, settings, doctors] = await Promise.all([
    getDoctorBySlug(slug),
    listDoctorSchedules(),
    listDoctorServices(),
    listServices(),
    getSettings(),
    listDoctors(),
  ]);

  if (!doctor) notFound();

  const doctorScheduleRows = schedulesForDoctor(schedules, doctor.id);
  const serviceIds = new Set(doctorServices.filter((link) => link.doctor_id === doctor.id).map((link) => link.service_id));
  const doctorServiceList = services.filter((service) => serviceIds.has(service.id));
  const displayName = doctor.full_name?.startsWith('دکتر')
    ? doctor.full_name
    : `${doctor.title_prefix || 'دکتر'} ${doctor.full_name}`;

  const jsonLd =
    doctor.is_sample
      ? null
      : {
          '@context': 'https://schema.org',
          '@type': 'Physician',
          name: displayName,
          medicalSpecialty: doctor.specialty,
          description: doctor.bio,
          image: doctor.photo_url,
          worksFor: { '@type': 'MedicalClinic', name: settings.clinic_name },
        };

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}

      <PageHero
        eyebrow={doctor.specialty}
        title={displayName}
        breadcrumb={[{ label: 'پزشکان', href: '/doctors' }, { label: displayName }]}
      />

      <section className="section bg-white">
        <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-card">
              <SmartImage
                src={doctor.photo_url}
                alt={`تصویرسازی پروفایل ${displayName}`}
                className="h-80 w-full object-cover"
              />
            </div>
            {doctor.is_sample && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-6 text-amber-800">
                <SampleBadge />
                <p className="mt-2">
                  این پروفایل نمونه است و متعلق به پزشک واقعی نیست. داده‌های نمونه در نسخه عمومی منتشر نمی‌شوند و
                  پس از ثبت پزشکان واقعی جایگزین می‌گردند.
                </p>
              </div>
            )}

            <div className="card p-5">
              <h2 className="text-sm font-extrabold text-brand-950">دریافت نوبت</h2>
              <p className="mt-1 text-[11px] leading-6 text-slate-500">
                برای مشاهده ساعت‌های آزاد، ابتدا خدمت مورد نظر را انتخاب کنید.
              </p>
              <Link href={`/appointment?doctor=${doctor.id}`} className="btn-primary mt-4 w-full">
                <CalendarCheck size={16} aria-hidden />
                دریافت نوبت از این پزشک
              </Link>
              <a href={`tel:${settings.phone}`} className="btn-outline mt-2 w-full">
                <Phone size={15} aria-hidden />
                تماس با پذیرش
              </a>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip">
                <Stethoscope size={12} aria-hidden />
                {doctor.specialty}
              </span>
              {doctor.is_sample && <SampleBadge />}
            </div>

            <h2 className="mt-5 text-lg font-extrabold text-brand-950">درباره پزشک</h2>
            <p className="mt-2 text-xs leading-7 text-slate-600 sm:text-sm sm:leading-8">
              {doctor.bio || 'توضیحات این پروفایل پس از تکمیل توسط مدیر کل نمایش داده می‌شود.'}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <h3 className="inline-flex items-center gap-2 text-sm font-bold text-brand-950">
                  <Clock size={16} className="text-tealish-600" aria-hidden />
                  روزها و ساعات حضور
                </h3>
                <ul className="mt-3 divide-y divide-slate-100 text-xs">
                  {doctorScheduleRows.map((row) => (
                    <li key={row.id} className="flex items-center justify-between py-2">
                      <span className="text-slate-600">{WEEKDAYS[Number(row.weekday)]}</span>
                      <span className="font-medium text-slate-700">
                        {formatClock(row.start_time)} تا {formatClock(row.end_time)}
                      </span>
                    </li>
                  ))}
                  {doctorScheduleRows.length === 0 && (
                    <li className="py-3 text-slate-400">ساعات حضور ثبت نشده است.</li>
                  )}
                </ul>
              </div>

              <div className="card p-5">
                <h3 className="inline-flex items-center gap-2 text-sm font-bold text-brand-950">
                  <GraduationCap size={16} className="text-tealish-600" aria-hidden />
                  خدمات مرتبط
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  {doctorServiceList.map((service) => (
                    <li key={service.id}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 transition hover:border-brand-200 hover:bg-brand-50/40"
                      >
                        <span className="text-slate-700">{service.title}</span>
                        <ArrowLeft size={13} className="text-slate-400" aria-hidden />
                      </Link>
                    </li>
                  ))}
                  {doctorServiceList.length === 0 && (
                    <li className="py-3 text-slate-400">خدمتی به این پزشک متصل نشده است.</li>
                  )}
                </ul>
              </div>
            </div>

            {doctors.length > 1 && (
              <div className="mt-8">
                <h3 className="text-sm font-extrabold text-brand-950">سایر پزشکان</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {doctors
                    .filter((item) => item.id !== doctor.id)
                    .slice(0, 5)
                    .map((item) => (
                      <Link
                        key={item.id}
                        href={`/doctors/${item.slug}`}
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-[11px] text-slate-600 transition hover:border-brand-300 hover:text-brand-800"
                      >
                        {item.title_prefix || 'دکتر'} {item.full_name} — {item.specialty}
                      </Link>
                    ))}
                </div>
              </div>
            )}

            <Link href="/doctors" className="btn-ghost mt-6 justify-start text-xs">
              <ArrowLeft size={14} aria-hidden />
              بازگشت به فهرست پزشکان
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
