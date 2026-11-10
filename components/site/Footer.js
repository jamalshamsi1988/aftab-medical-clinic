import Link from 'next/link';
import { Camera, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import Logo from './Logo';
import { toEnDigits } from '@/lib/digits';

const QUICK_LINKS = [
  { href: '/about', label: 'درباره کلینیک' },
  { href: '/services', label: 'خدمات پزشکی' },
  { href: '/doctors', label: 'پزشکان' },
  { href: '/equipment', label: 'تجهیزات' },
  { href: '/appointment', label: 'دریافت نوبت' },
  { href: '/appointment/track', label: 'پیگیری نوبت' },
  { href: '/faq', label: 'پرسش‌های متداول' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function Footer({ settings, services = [] }) {
  const phoneHref = `tel:${toEnDigits(settings?.phone || '')}`;
  const socials = [
    { href: settings?.instagram, label: 'اینستاگرام', Icon: Camera },
    { href: settings?.telegram, label: 'تلگرام', Icon: Send },
    { href: settings?.whatsapp, label: 'واتس‌اپ', Icon: MessageCircle },
  ].filter((item) => item.href);

  return (
    <footer className="mt-auto bg-brand-950 text-white/70">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo variant="light" />
            <p className="mt-4 text-xs leading-7 text-white/60">{settings?.about_short}</p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-white/60">
              <MapPin size={14} className="text-tealish-400" aria-hidden />
              {settings?.address}
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-white">دسترسی سریع</h2>
            <ul className="grid grid-cols-2 gap-y-2.5 text-xs">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-white">خدمات</h2>
            <ul className="space-y-2.5 text-xs">
              {services.slice(0, 5).map((service) => (
                <li key={service.id}>
                  <Link href={`/services/${service.slug}`} className="transition hover:text-white">
                    {service.title}
                  </Link>
                </li>
              ))}
              {services.length === 0 && <li className="text-white/40">خدمات پس از انتشار نمایش داده می‌شوند.</li>}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-bold text-white">ارتباط با ما</h2>
            <ul className="space-y-3 text-xs">
              <li>
                <a href={phoneHref} className="inline-flex items-center gap-2 transition hover:text-white">
                  <Phone size={15} className="text-tealish-400" aria-hidden />
                  <span dir="ltr">{settings?.phone}</span>
                </a>
              </li>
              {settings?.email && (
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="inline-flex items-center gap-2 transition hover:text-white"
                    dir="ltr"
                  >
                    <Mail size={15} className="text-tealish-400" aria-hidden />
                    {settings.email}
                  </a>
                </li>
              )}
              <li className="flex items-start gap-2">
                <Clock size={15} className="mt-0.5 shrink-0 text-tealish-400" aria-hidden />
                <span className="leading-6">{settings?.working_hours_summary}</span>
              </li>
              {settings?.map_url && (
                <li>
                  <a
                    href={settings.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-tealish-300 transition hover:text-white"
                  >
                    <MapPin size={15} aria-hidden />
                    مشاهده موقعیت روی نقشه
                  </a>
                </li>
              )}
            </ul>

            {socials.length > 0 && (
              <div className="mt-4 flex items-center gap-2">
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:border-tealish-400/40 hover:text-white"
                  >
                    <Icon size={16} aria-hidden />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[11px] leading-6 text-white/50">
          تصاویر این وب‌سایت تصویرسازی و نمونه هستند و پس از تأیید مدیریت با تصاویر واقعی کلینیک جایگزین می‌شوند.
          اطلاعات پزشکان نمونه، غیرواقعی است و در نسخه عمومی منتشر نمی‌شود.
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} کلینیک هموطن — تمامی حقوق محفوظ است.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition hover:text-white">
              حریم خصوصی
            </Link>
            <Link href="/terms" className="transition hover:text-white">
              قوانین استفاده
            </Link>
            <Link href="/admin/login" className="transition hover:text-white">
              ورود کارکنان
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
