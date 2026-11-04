'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  CalendarDays,
  CalendarOff,
  Clock3,
  ExternalLink,
  FileText,
  GalleryVerticalEnd,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Star,
  Stethoscope,
  UsersRound,
  Wrench,
  X,
} from 'lucide-react';
import Logo from '@/components/site/Logo';
import { ROLE_LABELS } from '@/lib/permissions';
import { logoutAction } from '@/app/admin/actions';

const ICONS = {
  dashboard: LayoutDashboard,
  appointments: CalendarDays,
  doctors: Stethoscope,
  services: FileText,
  equipment: Wrench,
  schedules: Clock3,
  holidays: CalendarOff,
  messages: Mail,
  reviews: Star,
  gallery: GalleryVerticalEnd,
  content: ImageIcon,
  users: UsersRound,
  settings: Settings,
};

const NAV = [
  { href: '/admin', label: 'داشبورد', permission: 'dashboard', key: 'dashboard' },
  { href: '/admin/appointments', label: 'نوبت‌ها', permission: 'appointments', key: 'appointments' },
  { href: '/admin/doctors', label: 'پزشکان', permission: 'doctors', key: 'doctors' },
  { href: '/admin/services', label: 'خدمات', permission: 'services', key: 'services' },
  { href: '/admin/equipment', label: 'تجهیزات', permission: 'equipment', key: 'equipment' },
  { href: '/admin/schedules', label: 'برنامه کاری', permission: 'schedules', key: 'schedules' },
  { href: '/admin/holidays', label: 'تعطیلات', permission: 'holidays', key: 'holidays' },
  { href: '/admin/messages', label: 'پیام‌ها', permission: 'messages', key: 'messages' },
  { href: '/admin/reviews', label: 'نظرات', permission: 'reviews', key: 'reviews' },
  { href: '/admin/gallery', label: 'گالری', permission: 'gallery', key: 'gallery' },
  { href: '/admin/content', label: 'محتوا و پرسش‌ها', permission: 'content', key: 'content' },
  { href: '/admin/users', label: 'کارکنان', permission: 'users', key: 'users' },
  { href: '/admin/settings', label: 'تنظیمات', permission: 'settings', key: 'settings' },
];

export default function AdminShell({ session, isDemo = false, children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const permissions = session.permissions || [];
  const visible = NAV.filter((item) => session.role === 'super_admin' || permissions.includes(item.permission));

  const isActive = (href) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Logo variant="light" href="/admin" />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/70 lg:hidden"
          aria-label="بستن منو"
        >
          <X size={18} />
        </button>
      </div>

      <nav aria-label="منوی مدیریت" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visible.map((item) => {
          const Icon = ICONS[item.key] || LayoutDashboard;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                isActive(item.href)
                  ? 'bg-white/10 text-white shadow-inner'
                  : 'text-white/60 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={16} aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="rounded-xl bg-white/5 px-3 py-2.5">
          <p className="text-[11px] font-bold text-white">{session.actorName || 'کارمند'}</p>
          <p className="mt-0.5 text-[10px] text-white/50">{ROLE_LABELS[session.role] || session.role}</p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] text-white/50 transition hover:bg-white/5 hover:text-white"
        >
          <ExternalLink size={14} aria-hidden />
          مشاهده سایت
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[11px] text-rose-300 transition hover:bg-rose-500/10"
          >
            <LogOut size={14} aria-hidden />
            خروج از حساب
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-64 bg-brand-950 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/50"
            aria-label="بستن منو"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 w-64 bg-brand-950">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pr-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 lg:hidden"
                aria-label="باز کردن منو"
              >
                <Menu size={18} />
              </button>
              <div>
                <p className="text-[10px] text-slate-400">پنل مدیریت</p>
                <p className="text-xs font-bold text-brand-950">{ROLE_LABELS[session.role] || 'کارمند'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isDemo && (
                <span className="hidden rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-800 sm:inline-flex">
                  حالت پیش‌نمایش — داده‌ها موقت
                </span>
              )}
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-xs font-bold text-brand-800">
                {(session.actorName || 'ک').slice(0, 1)}
              </span>
            </div>
          </div>
        </header>

        {isDemo && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] leading-6 text-amber-800 sm:px-6">
            این پنل در حالت پیش‌نمایش اجرا می‌شود: داده‌ها در حافظه نگهداری می‌شوند و با راه‌اندازی مجدد سرور بازنشانی
            می‌شوند. برای عملیات واقعی، Supabase را طبق مستندات متصل کنید.
          </div>
        )}

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
