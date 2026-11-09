import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Phone,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import SmartImage from "@/components/site/SmartImage";
import ArchiveFigure from "@/components/site/ArchiveFigure";
import ServiceIcon from "@/components/site/ServiceIcon";
import { SampleBadge } from "@/components/ui/Badges";
import {
  getServiceBySlug,
  getSettings,
  listDoctors,
  listDoctorSchedules,
  listDoctorServices,
  listServices,
} from "@/lib/data";
import { weeklyScheduleText } from "@/lib/schedule";
import { formatPrice, toFaDigits } from "@/lib/digits";
import { formatJalaliDateTime } from "@/lib/jalali";
import { stockPhotoFor } from "@/lib/stock-images";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "خدمت یافت نشد" };
  return {
    title: service.title,
    description:
      service.short_description || service.description?.slice(0, 150),
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${service.title} | کلینیک آفتاب`,
      description: service.short_description,
      images: [service.image_url || "/images/hero-mri.jpg"],
    },
  };
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const [service, settings, doctors, schedules, doctorServices] =
    await Promise.all([
      getServiceBySlug(slug),
      getSettings(),
      listDoctors(),
      listDoctorSchedules(),
      listDoctorServices(),
    ]);

  if (!service) notFound();

  const doctorIds = new Set(
    doctorServices
      .filter((link) => link.service_id === service.id)
      .map((link) => link.doctor_id),
  );
  const relatedDoctors = doctors.filter((doctor) => doctorIds.has(doctor.id));
  const paragraphs = (service.description || "").split("\n\n").filter(Boolean);
  const servicePhoto = stockPhotoFor(service.image_url);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: service.title,
    description: service.short_description,
    bodyLocation: "بوکان، آذربایجان غربی",
    howPerformed: service.description?.slice(0, 400),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHero
        eyebrow="جزئیات خدمت"
        title={service.title}
        description={service.short_description}
        breadcrumb={[
          { label: "خدمات پزشکی", href: "/services" },
          { label: service.title },
        ]}
      />

      <section className="section bg-white">
        <div className="container-page grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
          <div>
            {servicePhoto ? (
              <ArchiveFigure
                photo={servicePhoto}
                className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card"
                imageClassName="h-64 w-full object-cover sm:h-80"
                captionClassName="px-4 py-3 text-slate-500"
              />
            ) : (
              <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-card">
                <SmartImage
                  src={service.image_url}
                  alt={`تصویر خدمت ${service.title}`}
                  className="h-64 w-full object-cover sm:h-80"
                />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="chip">
                <Clock size={12} aria-hidden />
                مدت تقریبی: {toFaDigits(service.duration_minutes)} دقیقه
              </span>
              <span className="chip">
                {service.requires_doctor
                  ? "نیازمند انتخاب پزشک"
                  : "قابل رزرو بدون پزشک"}
              </span>
              <span className="chip">
                {formatPrice(service.price, settings.price_unit)}
              </span>
              {service.is_sample && <SampleBadge text="محتوای نمونه" />}
            </div>

            <div className="prose-fa mt-6">
              {paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
              {paragraphs.length === 0 && (
                <p>توضیحات این خدمت پس از تأیید مدیریت تکمیل می‌شود.</p>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-brand-950">
                <ShieldCheck
                  size={17}
                  className="text-tealish-600"
                  aria-hidden
                />
                نکات مهم پیش از مراجعه
              </h2>
              <ul className="mt-3 grid gap-2 text-xs leading-6 text-slate-600 sm:grid-cols-2">
                {[
                  "نوبت خود را از قبل ثبت و پس از تأیید پذیرش مراجعه کنید.",
                  "کارت ملی و مدارک قبلی مرتبط را همراه داشته باشید.",
                  "در صورت بارداری یا شرایط خاص، به کارشناسان اطلاع دهید.",
                  "دستورالعمل آماده‌سازی هنگام تأیید نوبت به شما گفته می‌شود.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      size={14}
                      className="mt-1 shrink-0 text-tealish-500"
                      aria-hidden
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {relatedDoctors.length > 0 && (
              <div className="mt-8">
                <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-950">
                  <Stethoscope
                    size={17}
                    className="text-brand-600"
                    aria-hidden
                  />
                  پزشکان مرتبط با این خدمت
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {relatedDoctors.map((doctor) => (
                    <Link
                      key={doctor.id}
                      href={`/doctors/${doctor.slug}`}
                      className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-card transition hover:border-brand-200"
                    >
                      <SmartImage
                        src={doctor.photo_url}
                        alt={`تصویرسازی ${doctor.full_name}`}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-brand-950">
                          {doctor.title_prefix || "دکتر"} {doctor.full_name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {doctor.specialty}
                        </p>
                        <p className="mt-1 truncate text-[10px] text-slate-400">
                          {weeklyScheduleText(schedules, doctor.id)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="card p-5">
              <h2 className="text-sm font-extrabold text-brand-950">
                دریافت نوبت این خدمت
              </h2>
              <p className="mt-2 text-[11px] leading-6 text-slate-500">
                پس از انتخاب تاریخ و ساعت، درخواست شما با وضعیت «در انتظار
                تأیید» ثبت می‌شود.
              </p>
              <Link
                href={`/appointment?service=${service.id}`}
                className="btn-primary mt-4 w-full"
              >
                <CalendarCheck size={16} aria-hidden />
                ثبت درخواست نوبت
              </Link>
              <a
                href={`tel:${settings.phone}`}
                className="btn-outline mt-2 w-full"
              >
                <Phone size={15} aria-hidden />
                تماس با پذیرش
              </a>
              <p
                className="mt-3 text-center text-[10px] text-slate-400"
                dir="ltr"
              >
                {settings.phone}
              </p>
            </div>

            <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4 text-[11px] leading-6 text-brand-900">
              {settings.notice_text}
            </div>

            <Link
              href="/services"
              className="btn-ghost w-full justify-start text-xs"
            >
              <ArrowLeft size={14} aria-hidden />
              بازگشت به فهرست خدمات
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
