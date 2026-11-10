import {
  Camera,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import ContactForm from "@/components/site/ContactForm";
import { getSettings, getWorkingHours } from "@/lib/data";
import { workingHoursSummary } from "@/lib/schedule";
import { toEnDigits } from "@/lib/digits";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "تماس با ما",
  description:
    "راه‌های ارتباط با کلینیک هموطن بوکان؛ شماره تماس، نشانی، ساعات کاری و فرم ارسال پیام.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, workingHours] = await Promise.all([
    getSettings(),
    getWorkingHours(),
  ]);
  const hours = workingHoursSummary(workingHours);
  const phoneHref = `tel:${toEnDigits(settings.phone || "")}`;

  const socials = [
    { href: settings.instagram, label: "اینستاگرام", Icon: Camera },
    { href: settings.telegram, label: "تلگرام", Icon: Send },
    { href: settings.whatsapp, label: "واتس‌اپ", Icon: MessageCircle },
  ].filter((item) => item.href);

  return (
    <>
      <PageHero
        eyebrow="تماس"
        title="با کلینیک هموطن در ارتباط باشید"
        description="برای هماهنگی نوبت، سؤال درباره خدمات یا پیگیری، از راه‌های زیر با ما در تماس باشید."
        breadcrumb={[{ label: "تماس با ما" }]}
      />

      <section className="section bg-mist">
        <div className="container-page grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-4">
            <div className="card p-5">
              <h2 className="text-sm font-extrabold text-brand-950">
                اطلاعات تماس
              </h2>
              <ul className="mt-4 space-y-4 text-xs">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Phone size={16} aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] text-slate-400">تلفن</p>
                    <a
                      href={phoneHref}
                      className="mt-0.5 block font-semibold text-brand-900"
                      dir="ltr"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Mail size={16} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-400">ایمیل</p>
                    <a
                      href={`mailto:${settings.email}`}
                      className="mt-0.5 block truncate font-semibold text-brand-900"
                      dir="ltr"
                    >
                      {settings.email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <MapPin size={16} aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] text-slate-400">نشانی</p>
                    <p className="mt-0.5 leading-6 text-slate-600">
                      {settings.address}
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <Clock size={16} aria-hidden />
                  </span>
                  <div>
                    <p className="text-[10px] text-slate-400">ساعات کاری</p>
                    <ul className="mt-1 space-y-1 text-slate-600">
                      {hours.map((row) => (
                        <li
                          key={row.weekday}
                          className="flex items-center justify-between gap-4"
                        >
                          <span>{row.weekday}</span>
                          <span
                            className={
                              row.isClosed ? "text-rose-600" : "text-slate-500"
                            }
                          >
                            {row.text}
                          </span>
                        </li>
                      ))}
                      {hours.length === 0 && (
                        <li className="text-slate-400">ثبت نشده است.</li>
                      )}
                    </ul>
                  </div>
                </li>
              </ul>

              {socials.length > 0 && (
                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                  {socials.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-700"
                      aria-label={label}
                    >
                      <Icon size={16} aria-hidden />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="card overflow-hidden">
              {settings.map_url ? (
                <a
                  href={settings.map_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-44 items-center justify-center bg-brand-50 text-xs font-semibold text-brand-800"
                >
                  <MapPin size={16} className="ml-1" aria-hidden />
                  مشاهده موقعیت روی نقشه
                </a>
              ) : (
                <div className="flex h-44 flex-col items-center justify-center gap-2 bg-slate-50 px-6 text-center">
                  <MapPin size={22} className="text-slate-300" aria-hidden />
                  <p className="text-[11px] leading-6 text-slate-500">
                    نشانی دقیق و لینک نقشه پس از ثبت توسط مدیریت در این بخش
                    نمایش داده می‌شود.
                  </p>
                </div>
              )}
            </div>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  );
}
