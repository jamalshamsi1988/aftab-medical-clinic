import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import SectionHeading from "@/components/site/SectionHeading";
import SmartImage from "@/components/site/SmartImage";
import {
  getSettings,
  getWorkingHours,
  listGallery,
  listReviews,
} from "@/lib/data";
import { workingHoursSummary } from "@/lib/schedule";
import { SampleBadge } from "@/components/ui/Badges";
import { toFaDigits } from "@/lib/digits";
import { STOCK_IMAGE_NOTE, stockPhotoFor } from "@/lib/stock-images";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "درباره کلینیک آفتاب",
  description:
    "معرفی کلینیک آفتاب بوکان؛ مرکز درمانگاهی و تصویربرداری پزشکی، امکانات، رویکرد پذیرش و اطلاعات تماس.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, gallery, workingHours, reviews] = await Promise.all([
    getSettings(),
    listGallery(),
    getWorkingHours(),
    listReviews(),
  ]);
  const hours = workingHoursSummary(workingHours);

  return (
    <>
      <PageHero
        eyebrow="درباره ما"
        title="کلینیک آفتاب؛ مرکز درمانگاهی و تصویربرداری پزشکی"
        description="کلینیک آفتاب در شهر بوکان، خدمات تصویربرداری پزشکی و ویزیت پزشکان متخصص را در یک مجموعه متمرکز ارائه می‌کند."
        breadcrumb={[{ label: "درباره ما" }]}
      />

      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading
              eyebrow="معرفی مرکز"
              title="رویکرد ما در ارائه خدمات"
            />
            <div className="prose-fa mt-5">
              {(settings.about_text || "")
                .split("\n\n")
                .filter(Boolean)
                .map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: CalendarCheck,
                  title: "پذیرش نوبت‌دار",
                  text: "نوبت‌ها پیش از مراجعه ثبت و توسط پذیرش تأیید می‌شوند.",
                },
                {
                  icon: Clock,
                  title: "کاهش زمان انتظار",
                  text: "زمان‌بندی بر اساس ظرفیت واقعی هر بازه انجام می‌شود.",
                },
                {
                  icon: Building2,
                  title: "مجموعه متمرکز",
                  text: "تصویربرداری و ویزیت در یک مرکز، بدون رفت‌وآمد اضافه.",
                },
                {
                  icon: CheckCircle2,
                  title: "اطلاع‌رسانی شفاف",
                  text: "مدارک لازم و نکات آماده‌سازی هنگام تأیید نوبت اطلاع داده می‌شود.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-700 shadow-card">
                    <Icon size={17} aria-hidden />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-brand-950">
                    {title}
                  </h3>
                  <p className="mt-1 text-[11px] leading-6 text-slate-500">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-card">
              <SmartImage
                src={gallery[1]?.image_url || "/images/gallery-2.svg"}
                alt="تصویرسازی فضای تصویربرداری"
                className="h-56 w-full object-cover"
              />
            </div>
            <div className="card p-5">
              <h2 className="text-sm font-extrabold text-brand-950">
                اطلاعات تماس و نشانی
              </h2>
              <ul className="mt-3 space-y-3 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <MapPin
                    size={15}
                    className="mt-0.5 shrink-0 text-tealish-600"
                    aria-hidden
                  />
                  <span className="leading-6">{settings.address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone
                    size={15}
                    className="shrink-0 text-tealish-600"
                    aria-hidden
                  />
                  <a
                    href={`tel:${settings.phone}`}
                    dir="ltr"
                    className="transition hover:text-brand-800"
                  >
                    {settings.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <Clock
                    size={15}
                    className="mt-0.5 shrink-0 text-tealish-600"
                    aria-hidden
                  />
                  <span className="leading-6">
                    {settings.working_hours_summary}
                  </span>
                </li>
              </ul>
              <Link
                href="/contact"
                className="btn-outline mt-4 w-full !py-2 text-xs"
              >
                صفحه تماس با ما
                <ArrowLeft size={14} aria-hidden />
              </Link>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-6 text-amber-800">
              تصاویر این صفحه تصویرسازی و نمونه هستند و به‌عنوان عکس واقعی
              کلینیک معرفی نمی‌شوند. پس از تأیید کارفرما، تصاویر واقعی از پنل
              مدیریت جایگزین می‌شوند.
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-mist">
        <div className="container-page grid gap-8 lg:grid-cols-2">
          <div className="card p-6">
            <SectionHeading eyebrow="برنامه کاری" title="ساعات کاری کلینیک" />
            <ul className="mt-5 divide-y divide-slate-100">
              {hours.map((row) => (
                <li
                  key={row.weekday}
                  className="flex items-center justify-between py-2.5 text-xs"
                >
                  <span className="font-medium text-slate-700">
                    {row.weekday}
                  </span>
                  <span
                    className={
                      row.isClosed
                        ? "font-semibold text-rose-600"
                        : "text-slate-600"
                    }
                  >
                    {row.text}
                  </span>
                </li>
              ))}
              {hours.length === 0 && (
                <li className="py-3 text-xs text-slate-400">
                  برنامه کاری ثبت نشده است.
                </li>
              )}
            </ul>
            <p className="mt-4 text-[11px] leading-6 text-slate-500">
              ساعات کاری و تعطیلات از پنل مدیریت قابل ویرایش است؛ ممکن است در
              مناسبت‌ها تغییر کند.
            </p>
          </div>

          <div>
            <SectionHeading eyebrow="گالری" title="نمایی از فضای کلینیک" />
            <div className="mt-5 grid grid-cols-2 gap-3">
              {gallery.slice(0, 4).map((image) => (
                <figure
                  key={image.id}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card"
                >
                  <SmartImage
                    src={image.image_url}
                    alt={image.title}
                    className="h-28 w-full object-cover sm:h-36"
                  />
                  <figcaption className="px-3 py-2 text-[10px] text-slate-500">
                    <div className="flex items-center justify-between gap-1">
                      <span className="line-clamp-1">{image.title}</span>
                      {image.is_sample && <SampleBadge text="نمونه" />}
                    </div>
                    {stockPhotoFor(image.image_url) && (
                      <p className="mt-0.5 text-[9px] text-slate-400">
                        {STOCK_IMAGE_NOTE}
                      </p>
                    )}
                  </figcaption>
                </figure>
              ))}
              {gallery.length === 0 && (
                <p className="col-span-2 rounded-2xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-400">
                  گالری پس از بارگذاری تصاویر مدیریت نمایش داده می‌شود.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="bg-white py-12">
          <div className="container-page">
            <SectionHeading
              eyebrow="نظرات"
              title="نظر مراجعه‌کنندگان"
              description="نظرات پس از تأیید مدیریت در سایت منتشر می‌شوند."
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.slice(0, 3).map((review) => (
                <div key={review.id} className="card p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-900">
                      {review.patient_name}
                    </span>
                    <span className="text-[11px] text-sun-600">
                      {"★".repeat(review.rating)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-slate-600">
                    {review.comment}
                  </p>
                  {review.is_sample && (
                    <SampleBadge text="نظر نمونه" className="mt-3" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-brand-950 py-12 text-white">
        <div className="container-page flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-start">
          <div>
            <h2 className="text-lg font-extrabold">آماده دریافت نوبت هستید؟</h2>
            <p className="mt-1 text-xs text-white/65">
              ثبت درخواست آنلاین انجام می‌شود و پس از بررسی پذیرش تأیید می‌گردد.
            </p>
          </div>
          <Link href="/appointment" className="btn-sun">
            <CalendarCheck size={17} aria-hidden />
            دریافت نوبت آنلاین
          </Link>
        </div>
      </section>

      <span className="hidden">{toFaDigits("")}</span>
    </>
  );
}
