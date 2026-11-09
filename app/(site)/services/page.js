import Link from "next/link";
import { ArrowLeft, CalendarCheck, Clock, Scan } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import SmartImage from "@/components/site/SmartImage";
import ArchiveTag from "@/components/site/ArchiveTag";
import ServiceIcon from "@/components/site/ServiceIcon";
import EmptyState from "@/components/ui/EmptyState";
import { SampleBadge } from "@/components/ui/Badges";
import {
  listDoctors,
  listDoctorSchedules,
  listDoctorServices,
  listServices,
} from "@/lib/data";
import { activeDaysText } from "@/lib/schedule";
import { formatPrice, toFaDigits } from "@/lib/digits";
import { stockPhotoFor } from "@/lib/stock-images";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "خدمات پزشکی",
  description:
    "فهرست خدمات پزشکی کلینیک آفتاب بوکان شامل ام‌آر‌آی، تصویربرداری پزشکی، رادیولوژی، سونوگرافی و ویزیت پزشکان متخصص.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, doctors, schedules, doctorServices] = await Promise.all([
    listServices(),
    listDoctors(),
    listDoctorSchedules(),
    listDoctorServices(),
  ]);

  const doctorsByService = new Map();
  for (const link of doctorServices) {
    const doctor = doctors.find((item) => item.id === link.doctor_id);
    if (!doctor) continue;
    if (!doctorsByService.has(link.service_id))
      doctorsByService.set(link.service_id, []);
    doctorsByService.get(link.service_id).push(doctor);
  }

  return (
    <>
      <PageHero
        eyebrow="خدمات پزشکی"
        title="خدمات کلینیک آفتاب"
        description="خدمات فعال کلینیک به همراه مدت زمان، شرایط پذیرش و پزشکان مرتبط. برای دریافت نوبت، خدمت مورد نظر را انتخاب کنید."
        breadcrumb={[{ label: "خدمات پزشکی" }]}
      />

      <section className="section bg-mist">
        <div className="container-page space-y-5">
          {services.map((service) => {
            const relatedDoctors = doctorsByService.get(service.id) || [];
            return (
              <article
                key={service.id}
                className="card overflow-hidden lg:flex"
              >
                <div className="relative h-48 shrink-0 overflow-hidden lg:h-auto lg:w-72">
                  <SmartImage
                    src={service.image_url}
                    alt={`تصویر خدمت ${service.title}`}
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-brand-950/40 to-transparent lg:bg-gradient-to-l"
                    aria-hidden
                  />
                  {stockPhotoFor(service.image_url) && <ArchiveTag />}
                  {service.is_sample && (
                    <span className="absolute right-3 top-3">
                      <SampleBadge text="محتوای نمونه" />
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                        <ServiceIcon name={service.icon} size={20} />
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold text-brand-950">
                          {service.title}
                        </h2>
                        <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-500">
                          {service.short_description}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                      <span className="chip">
                        <Clock size={12} aria-hidden />
                        {toFaDigits(service.duration_minutes)} دقیقه
                      </span>
                      <span className="chip">{formatPrice(service.price)}</span>
                      <span className="chip">
                        {service.requires_doctor
                          ? "نیازمند انتخاب پزشک"
                          : "بدون نیاز به پزشک"}
                      </span>
                    </div>
                  </div>

                  {relatedDoctors.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-600">
                        پزشکان مرتبط:
                      </span>
                      {relatedDoctors.slice(0, 4).map((doctor) => (
                        <Link
                          key={doctor.id}
                          href={`/doctors/${doctor.slug}`}
                          className="rounded-full border border-slate-200 px-2.5 py-1 transition hover:border-brand-300 hover:text-brand-800"
                        >
                          {doctor.title_prefix || "دکتر"} {doctor.full_name} (
                          {activeDaysText(schedules, doctor.id)})
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                    <Link
                      href={`/services/${service.slug}`}
                      className="btn-outline !py-2 text-xs"
                    >
                      جزئیات کامل
                      <ArrowLeft size={14} aria-hidden />
                    </Link>
                    <Link
                      href={`/appointment?service=${service.id}`}
                      className="btn-primary !py-2 text-xs"
                    >
                      <CalendarCheck size={14} aria-hidden />
                      دریافت نوبت این خدمت
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}

          {services.length === 0 && (
            <EmptyState
              icon={Scan}
              title="خدمتی برای نمایش ثبت نشده است"
              description="خدمات پس از تأیید و انتشار توسط مدیریت در این صفحه نمایش داده می‌شوند."
              action={
                <Link href="/contact" className="btn-outline">
                  تماس با کلینیک
                </Link>
              }
            />
          )}
        </div>
      </section>
    </>
  );
}
