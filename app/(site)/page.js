import Link from "next/link";
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Quote,
  Scan,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Users,
} from "lucide-react";
import ArchiveFigure from "@/components/site/ArchiveFigure";
import ArchiveTag from "@/components/site/ArchiveTag";
import SectionHeading from "@/components/site/SectionHeading";
import DoctorCard from "@/components/site/DoctorCard";
import FaqAccordion from "@/components/site/FaqAccordion";
import SmartImage from "@/components/site/SmartImage";
import ServiceIcon from "@/components/site/ServiceIcon";
import EmptyState from "@/components/ui/EmptyState";
import { SampleBadge } from "@/components/ui/Badges";
import {
  getSettings,
  listDoctorSchedules,
  listDoctorServices,
  listDoctors,
  listEquipment,
  listFaqs,
  listGallery,
  listReviews,
  listServices,
} from "@/lib/data";
import { formatJalaliDateTime } from "@/lib/jalali";
import { toFaDigits } from "@/lib/digits";
import {
  STOCK_IMAGES,
  STOCK_IMAGE_NOTE,
  stockPhotoFor,
} from "@/lib/stock-images";

export const dynamic = "force-dynamic";

export const metadata = {
  alternates: { canonical: "/" },
};

const FEATURES = [
  {
    icon: CalendarCheck,
    title: "نوبت‌گیری آنلاین",
    text: "ثبت درخواست نوبت در چند مرحله ساده و دریافت کد پیگیری برای مشاهده وضعیت.",
  },
  {
    icon: Scan,
    title: "تصویربرداری پزشکی",
    text: "خدمات ام‌آر‌آی، رادیولوژی و سونوگرافی با پذیرش نوبت‌دار و زمان‌بندی منظم.",
  },
  {
    icon: Stethoscope,
    title: "ویزیت پزشکان متخصص",
    text: "انتخاب پزشک و زمان حضور، بر اساس برنامه منتشرشده توسط مدیریت کلینیک.",
  },
  {
    icon: ShieldCheck,
    title: "حریم خصوصی",
    text: "اطلاعات نوبت و شماره تماس مراجعه‌کنندگان فقط در مسیرهای مجاز قابل دسترسی است.",
  },
];

const STEPS = [
  {
    title: "انتخاب خدمت",
    text: "از میان خدمات فعال، خدمت مورد نیاز خود را انتخاب کنید.",
  },
  { title: "انتخاب پزشک", text: "در صورت نیاز، پزشک مورد نظر را انتخاب کنید." },
  { title: "انتخاب تاریخ", text: "تاریخ مراجعه را از تقویم شمسی انتخاب کنید." },
  {
    title: "انتخاب ساعت",
    text: "ساعت‌های آزاد بر اساس ظرفیت نمایش داده می‌شوند.",
  },
  { title: "ثبت اطلاعات", text: "نام و شماره تماس خود را وارد کنید." },
  {
    title: "دریافت کد پیگیری",
    text: "کد پیگیری را برای مشاهده وضعیت نوبت نگه دارید.",
  },
];

export default async function HomePage() {
  const [
    settings,
    services,
    doctors,
    equipment,
    reviews,
    faqs,
    gallery,
    schedules,
    doctorServices,
  ] = await Promise.all([
    getSettings(),
    listServices(),
    listDoctors(),
    listEquipment(),
    listReviews(),
    listFaqs(),
    listGallery(),
    listDoctorSchedules(),
    listDoctorServices(),
  ]);

  const servicesById = new Map(
    services.map((service) => [service.id, service]),
  );
  const servicesByDoctor = new Map();
  for (const link of doctorServices) {
    const service = servicesById.get(link.service_id);
    if (!service) continue;
    if (!servicesByDoctor.has(link.doctor_id))
      servicesByDoctor.set(link.doctor_id, []);
    servicesByDoctor.get(link.doctor_id).push(service);
  }

  const imaging = equipment[0] || null;
  const phoneHref = `tel:${settings.phone?.replace(/[^\d۰-۹]/g, "") || ""}`;
  // تصویر Hero از تنظیمات خوانده می‌شود؛ تا وقتی مدیر تصویر واقعی بارگذاری نکرده و
  // مقدار قدیمی (تصویرسازی SVG) باقی مانده، تصویر آرشیوی MRI نمایش داده می‌شود.
  const LEGACY_HERO_IMAGE = "/images/hero-imaging.svg";
  const heroImageSrc =
    !settings.hero_image || settings.hero_image === LEGACY_HERO_IMAGE
      ? STOCK_IMAGES.hero.src
      : settings.hero_image;
  // متن «تصویر آرشیوی» فقط زمانی نمایش داده می‌شود که تصویر Hero یکی از تصاویر
  // آرشیوی آماده باشد؛ اگر مدیر تصویر واقعی کلینیک را بارگذاری کند، این متن حذف می‌شود.
  const heroPhoto = stockPhotoFor(heroImageSrc);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalClinic",
    name: settings.clinic_name,
    alternateName: settings.clinic_name_en,
    description: settings.about_short,
    url: process.env.NEXT_PUBLIC_CLINIC_SITE_URL || undefined,
    image: heroImageSrc,
    address: {
      "@type": "PostalAddress",
      addressLocality: "بوکان",
      addressRegion: "آذربایجان غربی",
      addressCountry: "IR",
    },
    areaServed: { "@type": "City", name: "بوکان" },
    medicalSpecialty: ["Radiology", "PrimaryCare"],
    availableService: services.map((service) => ({
      "@type": "MedicalProcedure",
      name: service.title,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-brand-950 text-white">
        <img
          src={heroImageSrc}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div
          className="absolute inset-0 bg-gradient-to-l from-brand-950 via-brand-950/90 to-brand-900/60"
          aria-hidden
        />
        <div className="container-page relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium text-white/90">
              <Sparkles size={14} className="text-sun-300" aria-hidden />
              مرکز درمانگاهی و تصویربرداری پزشکی در بوکان
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-[1.4] sm:text-4xl lg:text-[2.9rem]">
              {settings.hero_title}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-8 text-white/75 sm:text-base">
              {settings.hero_subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/appointment" className="btn-sun">
                <CalendarCheck size={18} aria-hidden />
                دریافت نوبت آنلاین
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                آشنایی با خدمات
                <ArrowLeft size={16} aria-hidden />
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
              {[
                { value: toFaDigits(services.length), label: "خدمت فعال" },
                {
                  value: toFaDigits(equipment.length),
                  label: "تجهیزات معرفی‌شده",
                },
                { value: "۲۴/۷", label: "ثبت نوبت آنلاین" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 backdrop-blur"
                >
                  <dt className="text-[10px] text-white/55">{item.label}</dt>
                  <dd className="mt-1 text-lg font-extrabold text-white">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden lg:block">
            {heroPhoto ? (
              <ArchiveFigure
                photo={heroPhoto}
                priority
                captionVariant="overlay"
                captionClassName="text-white/85"
                showPhotographer={false}
                className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/5 p-2 shadow-lift backdrop-blur"
                imageClassName="h-[22rem] w-full rounded-[1.6rem] object-cover"
              />
            ) : (
              <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-white/5 p-2 shadow-lift backdrop-blur">
                <img
                  src={heroImageSrc}
                  alt="تصویر فضای تصویربرداری پزشکی"
                  className="h-[22rem] w-full rounded-[1.6rem] object-cover"
                />
              </div>
            )}
            <div className="absolute -bottom-5 -right-4 w-56 rounded-2xl border border-white/20 bg-brand-900/90 p-4 shadow-lift backdrop-blur">
              <div className="flex items-center gap-2 text-tealish-300">
                <MapPin size={16} aria-hidden />
                <span className="text-[11px] font-bold">موقعیت کلینیک</span>
              </div>
              <p className="mt-2 text-[11px] leading-6 text-white/70">
                بوکان، استان آذربایجان غربی
              </p>
            </div>
            <div className="absolute -left-4 top-6 rounded-2xl border border-white/20 bg-white/95 px-4 py-3 text-brand-900 shadow-lift">
              <p className="text-[10px] text-slate-500">نوبت‌دهی</p>
              <p className="mt-0.5 text-xs font-extrabold">
                ثبت آنلاین + تأیید پذیرش
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-b border-slate-100 bg-white">
        <div className="container-page grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-2xl p-3 transition hover:bg-slate-50"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon size={20} aria-hidden />
              </span>
              <div>
                <h2 className="text-sm font-bold text-brand-950">{title}</h2>
                <p className="mt-1 text-[11px] leading-6 text-slate-500">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Services */}
      <section className="section bg-mist">
        <div className="container-page">
          <SectionHeading
            eyebrow="خدمات پزشکی"
            title="خدمات کلینیک هموطن"
            description="خدمات فعال کلینیک، مستقیماً از سامانه مدیریت خوانده می‌شوند. برای هر خدمت می‌توانید جزئیات را ببینید و نوبت ثبت کنید."
            action={
              <Link href="/services" className="btn-outline shrink-0">
                همه خدمات
                <ArrowLeft size={16} aria-hidden />
              </Link>
            }
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="card-hover group flex flex-col overflow-hidden"
              >
                <div className="relative h-40 overflow-hidden">
                  {" "}
                  <SmartImage
                    src={service.image_url}
                    alt={`تصویر خدمت ${service.title}`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-brand-950/50 to-transparent"
                    aria-hidden
                  />
                  {stockPhotoFor(service.image_url) && <ArchiveTag />}
                  <span className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-brand-700 shadow-card">
                    <ServiceIcon name={service.icon} size={18} />
                  </span>
                  {service.is_sample && (
                    <span className="absolute right-3 top-3">
                      <SampleBadge text="محتوای نمونه" />
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-extrabold text-brand-950">
                    {service.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-6 text-slate-500">
                    {service.short_description}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Clock size={13} aria-hidden />
                      {toFaDigits(service.duration_minutes)} دقیقه
                    </span>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 transition hover:text-brand-900"
                    >
                      جزئیات خدمت
                      <ArrowLeft size={14} aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            ))}

            {services.length === 0 && (
              <div className="sm:col-span-2 lg:col-span-3">
                <EmptyState
                  icon={Scan}
                  title="خدمات در حال به‌روزرسانی است"
                  description="فهرست خدمات این مرکز پس از تأیید مدیریت منتشر می‌شود. برای هماهنگی می‌توانید تلفنی تماس بگیرید."
                  action={
                    <Link href="/contact" className="btn-outline">
                      تماس با کلینیک
                    </Link>
                  }
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section bg-white">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="درباره کلینیک"
              title="یک مجموعه متمرکز برای تصویربرداری و ویزیت"
              description={settings.about_short}
            />
            <div className="prose-fa mt-5 max-w-xl">
              {(settings.about_text || "")
                .split("\n\n")
                .filter(Boolean)
                .slice(0, 2)
                .map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 24)}
                    className="text-xs leading-7 text-slate-600 sm:text-sm sm:leading-8"
                  >
                    {paragraph}
                  </p>
                ))}
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "پذیرش نوبت‌دار و کاهش زمان انتظار",
                "پیگیری وضعیت نوبت به‌صورت آنلاین",
                "اطلاع‌رسانی شفاف درباره مدارک لازم",
                "فضای آرام و منظم برای مراجعه‌کنندگان",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-slate-600"
                >
                  <CheckCircle2
                    size={15}
                    className="mt-0.5 shrink-0 text-tealish-500"
                    aria-hidden
                  />
                  {item}
                </li>
              ))}
            </ul>

            <Link href="/about" className="btn-outline mt-7">
              بیشتر درباره کلینیک بدانید
              <ArrowLeft size={15} aria-hidden />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ArchiveFigure
              photo={STOCK_IMAGES.waitingRoom}
              className="col-span-2 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card"
              imageClassName="h-44 w-full object-cover sm:h-56"
              captionClassName="px-4 pb-3 pt-2 text-slate-500"
            />
            {[gallery[0], gallery[1], gallery[2], gallery[3]]
              .filter(Boolean)
              .map((image, index) => (
                <figure
                  key={image.id}
                  className={`relative overflow-hidden rounded-3xl border border-slate-100 shadow-card ${
                    index === 1 ? "mt-8" : ""
                  }`}
                >
                  <SmartImage
                    src={image.image_url}
                    alt={image.title}
                    className="h-40 w-full object-cover transition duration-500 hover:scale-105 sm:h-48"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-950/70 to-transparent px-3 py-2 text-[10px] text-white/90">
                    {image.title}
                    {stockPhotoFor(image.image_url) && (
                      <span className="mt-0.5 block text-[9px] text-white/70">
                        {STOCK_IMAGE_NOTE}
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            {gallery.length === 0 && (
              <div className="col-span-2 rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-16 text-center text-xs text-slate-400">
                تصاویر کلینیک پس از بارگذاری مدیریت نمایش داده می‌شوند.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Imaging highlight */}
      {imaging && (
        <section className="relative overflow-hidden bg-brand-900 py-16 text-white sm:py-20">
          <div
            className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-tealish-400/10 blur-3xl"
            aria-hidden
          />
          <div className="container-page grid items-center gap-10 lg:grid-cols-2">
            <div className="relative order-2 lg:order-1">
              <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 p-2">
                <SmartImage
                  src={imaging.image_url}
                  alt={`تصویرسازی ${imaging.name}`}
                  className="h-64 w-full rounded-[1.6rem] object-cover sm:h-80"
                />
              </div>
              <div className="absolute -bottom-4 right-4 inline-flex items-center gap-2 rounded-xl bg-sun-300 px-3 py-2 text-[11px] font-bold text-brand-950 shadow-lift">
                <Scan size={15} aria-hidden />
                پذیرش نوبت‌دار
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-tealish-200">
                بخش تصویربرداری
              </span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                {imaging.name}
              </h2>
              <p className="mt-4 text-sm leading-8 text-white/70">
                {imaging.description}
              </p>

              <div className="mt-5 rounded-2xl border border-amber-300/30 bg-amber-300/10 px-4 py-3 text-[11px] leading-6 text-amber-100">
                مشخصات فنی و کاربردهای تخصصی دستگاه، فقط پس از تأیید کارفرما
                منتشر می‌شود. تا آن زمان از ارائه مشخصات حدسی خودداری می‌کنیم.
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/equipment/${imaging.slug}`} className="btn-sun">
                  جزئیات تجهیزات
                  <ArrowLeft size={16} aria-hidden />
                </Link>
                <Link
                  href="/appointment"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <CalendarCheck size={16} aria-hidden />
                  دریافت نوبت
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Doctors */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow="پزشکان"
            title="پزشکان و زمان حضور"
            description="فهرست پزشکان و روزهای حضور ایشان از سامانه مدیریت خوانده می‌شود. اطلاعات نمونه در نسخه عمومی منتشر نمی‌شود."
            action={
              <Link href="/doctors" className="btn-outline shrink-0">
                همه پزشکان
                <ArrowLeft size={16} aria-hidden />
              </Link>
            }
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.slice(0, 3).map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                schedules={schedules}
                services={servicesByDoctor.get(doctor.id) || []}
              />
            ))}
          </div>

          {doctors.length === 0 && (
            <div className="mt-8">
              <EmptyState
                icon={Users}
                title="فهرست پزشکان در حال تکمیل است"
                description="اطلاعات پزشکان پس از ثبت و تأیید مدیر کل در سایت منتشر می‌شود."
                action={
                  <Link href="/appointment" className="btn-primary">
                    ثبت درخواست نوبت
                  </Link>
                }
              />
            </div>
          )}
        </div>
      </section>

      {/* Steps */}
      <section className="section bg-mist">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <SectionHeading
                eyebrow="فرآیند نوبت‌دهی"
                title="در چند مرحله ساده نوبت بگیرید"
                description="نوبت شما پس از ثبت، توسط مسئول پذیرش بررسی و تأیید می‌شود."
              />
              <ArchiveFigure
                photo={STOCK_IMAGES.radiologist}
                className="mt-6 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card"
                imageClassName="h-48 w-full object-cover sm:h-56"
                captionClassName="px-4 py-3 text-slate-500"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {STEPS.map((step, index) => (
                <div key={step.title} className="card relative p-5">
                  <span className="absolute left-4 top-4 text-3xl font-black text-brand-50">
                    {toFaDigits(index + 1)}
                  </span>
                  <h3 className="relative text-sm font-extrabold text-brand-950">
                    {step.title}
                  </h3>
                  <p className="relative mt-2 text-xs leading-6 text-slate-500">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-8 text-center">
            <Link href="/appointment" className="btn-primary">
              <CalendarCheck size={17} aria-hidden />
              شروع فرآیند نوبت‌گیری
            </Link>
          </div>
        </div>
      </section>

      {/* Equipment */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow="تجهیزات"
            title="تجهیزات تصویربرداری"
            description="معرفی تجهیزات بر اساس اطلاعات تأییدشده منتشر می‌شود؛ مشخصات فنی حدسی در سایت قرار نمی‌گیرد."
            action={
              <Link href="/equipment" className="btn-outline shrink-0">
                همه تجهیزات
                <ArrowLeft size={16} aria-hidden />
              </Link>
            }
          />
          <div className="mt-8">
            <ArchiveFigure
              photo={STOCK_IMAGES.imagingRoom}
              className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card"
              imageClassName="h-52 w-full object-cover sm:h-64 lg:h-72"
              captionClassName="px-4 py-3 text-slate-500"
            />
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {equipment.map((item) => (
              <Link
                key={item.id}
                href={`/equipment/${item.slug}`}
                className="card-hover group overflow-hidden"
              >
                <div className="relative h-44 overflow-hidden">
                  <SmartImage
                    src={item.image_url}
                    alt={`تصویرسازی ${item.name}`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-brand-950/60 to-transparent"
                    aria-hidden
                  />
                  <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-brand-800">
                    {item.category || "تجهیزات"}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-sm font-extrabold text-brand-950">
                    {item.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-6 text-slate-500">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="section bg-mist">
          <div className="container-page">
            <SectionHeading
              eyebrow="نظرات"
              title="تجربه مراجعه‌کنندگان"
              description="نظرات پس از تأیید مدیریت منتشر می‌شوند. نمونه‌های نمایشی با برچسب مشخص شده‌اند."
            />
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {reviews.slice(0, 3).map((review) => (
                <figure
                  key={review.id}
                  className="card flex h-full flex-col p-6"
                >
                  <Quote size={26} className="text-brand-100" aria-hidden />
                  <blockquote className="mt-3 flex-1 text-xs leading-7 text-slate-600">
                    {review.comment}
                  </blockquote>
                  <figcaption className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-bold text-brand-900">
                      {review.patient_name}
                    </span>
                    <span
                      className="flex items-center gap-0.5"
                      aria-label={`امتیاز ${toFaDigits(review.rating)} از ۵`}
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          size={13}
                          className={
                            index < review.rating
                              ? "fill-sun-300 text-sun-300"
                              : "text-slate-200"
                          }
                          aria-hidden
                        />
                      ))}
                    </span>
                  </figcaption>
                  {review.is_sample && (
                    <div className="mt-3">
                      <SampleBadge text="نظر نمونه" />
                    </div>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {faqs.length > 0 && (
        <section className="section bg-white">
          <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionHeading
                eyebrow="پرسش‌های متداول"
                title="پاسخ سؤال‌های رایج"
                description="اگر پاسخ سؤال خود را پیدا نکردید، از طریق صفحه تماس با ما پیام بگذارید."
              />
              <Link href="/faq" className="btn-outline mt-6">
                همه پرسش‌ها
                <ArrowLeft size={15} aria-hidden />
              </Link>
            </div>
            <FaqAccordion items={faqs.slice(0, 5)} />
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="relative overflow-hidden bg-brand-950 py-14 text-white">
        <div
          className="pointer-events-none absolute -left-10 -top-10 h-64 w-64 rounded-full bg-sun-300/10 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-tealish-400/15 blur-3xl"
          aria-hidden
        />
        <div className="container-page relative flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-start">
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              برای دریافت نوبت، همین حالا اقدام کنید
            </h2>
            <p className="mt-2 text-xs leading-6 text-white/65 sm:text-sm">
              ثبت درخواست آنلاین است و پس از تأیید پذیرش نهایی می‌شود.{" "}
              {settings.notice_text}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/appointment" className="btn-sun">
              <CalendarCheck size={17} aria-hidden />
              دریافت نوبت آنلاین
            </Link>
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10"
            >
              <Phone size={16} aria-hidden />
              تماس با کلینیک
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
