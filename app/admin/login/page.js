import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CalendarCheck, ShieldCheck } from 'lucide-react';
import LoginForm from '@/components/admin/LoginForm';
import Logo from '@/components/site/Logo';
import { getStaffSession } from '@/lib/auth';
import { DEMO_CREDENTIALS, isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'ورود به پنل مدیریت',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getStaffSession();
  if (session) redirect('/admin');

  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <Logo variant="light" />
          <h1 className="mt-12 text-2xl font-extrabold leading-relaxed">
            پنل مدیریت
            <br />
            کلینیک هموطن
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-8 text-white/60">
            مدیریت نوبت‌ها، پزشکان، خدمات، برنامه کاری و محتوای سایت — بدون نیاز به دانش برنامه‌نویسی.
          </p>
        </div>

        <ul className="space-y-3 text-[11px] text-white/60">
          {[
            'دسترسی نقش‌ها در پایگاه داده اعمال می‌شود.',
            'تغییر وضعیت نوبت‌ها با تاریخچه ثبت می‌شود.',
            'اطلاعات مراجعه‌کنندگان فقط برای کارکنان مجاز قابل مشاهده است.',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-tealish-400" aria-hidden />
              {item}
            </li>
          ))}
        </ul>

        <Link href="/" className="inline-flex items-center gap-2 text-[11px] text-white/50 hover:text-white">
          بازگشت به وب‌سایت کلینیک
        </Link>
      </div>

      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-6 lg:hidden">
            <Logo />
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="text-base font-extrabold text-brand-950">ورود کارکنان</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              برای مدیریت نوبت‌ها و محتوای سایت وارد شوید.
            </p>
            <div className="mt-5">
              <LoginForm
                demoMode={isDemoMode}
                demoEmail={isDemoMode ? DEMO_CREDENTIALS.email : ''}
                demoPassword={isDemoMode ? DEMO_CREDENTIALS.password : ''}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400">
            <Link href="/" className="hover:text-brand-700">
              صفحه اصلی سایت
            </Link>
            <Link href="/appointment/track" className="inline-flex items-center gap-1 hover:text-brand-700">
              <CalendarCheck size={13} aria-hidden />
              پیگیری نوبت
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
