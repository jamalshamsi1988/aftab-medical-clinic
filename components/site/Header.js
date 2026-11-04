'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CalendarCheck, Clock, MapPin, Menu, Phone, UserRoundSearch, X } from 'lucide-react';
import Logo from './Logo';
import { toEnDigits } from '@/lib/digits';

const NAV_LINKS = [
  { href: '/', label: 'صفحه اصلی' },
  { href: '/about', label: 'درباره ما' },
  { href: '/services', label: 'خدمات پزشکی' },
  { href: '/doctors', label: 'پزشکان' },
  { href: '/equipment', label: 'تجهیزات' },
  { href: '/appointment', label: 'نوبت‌دهی' },
  { href: '/contact', label: 'تماس با ما' },
];

export default function Header({ settings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const phoneHref = `tel:${toEnDigits(settings?.phone || '')}`;

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="hidden bg-brand-950 text-white/70 sm:block">
        <div className="container-page flex h-9 items-center justify-between gap-4 text-[11px]">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} className="text-tealish-400" aria-hidden />
              بوکان، آذربایجان غربی
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} className="text-tealish-400" aria-hidden />
              {settings?.working_hours_summary}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/appointment/track" className="inline-flex items-center gap-1.5 transition hover:text-white">
              <UserRoundSearch size={13} aria-hidden />
              پیگیری نوبت
            </Link>
            <span className="h-3 w-px bg-white/20" aria-hidden />
            <a href={phoneHref} className="inline-flex items-center gap-1.5 transition hover:text-white">
              <Phone size={13} aria-hidden />
              <span dir="ltr">{settings?.phone}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
          <Logo />

          <nav aria-label="ناوبری اصلی" className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? 'page' : undefined}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive(link.href)
                    ? 'text-brand-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-brand-800'
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-sun-400" aria-hidden />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/appointment" className="hidden btn-primary sm:inline-flex">
              <CalendarCheck size={17} aria-hidden />
              دریافت نوبت آنلاین
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-brand-900 lg:hidden"
              aria-label={open ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="lg:hidden">
          <div className="border-b border-slate-100 bg-white px-4 pb-6 pt-3 shadow-soft">
            <nav aria-label="ناوبری موبایل" className="grid gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive(link.href) ? 'bg-brand-50 text-brand-900' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/appointment/track"
                className="rounded-xl px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                پیگیری نوبت
              </Link>
            </nav>
            <div className="mt-4 grid gap-2">
              <Link href="/appointment" className="btn-primary w-full">
                <CalendarCheck size={18} aria-hidden />
                دریافت نوبت آنلاین
              </Link>
              <a href={phoneHref} className="btn-outline w-full">
                <Phone size={17} aria-hidden />
                تماس با کلینیک
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
