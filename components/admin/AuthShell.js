import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import Logo from '@/components/site/Logo';

/**
 * قالب مشترک صفحه‌های ورود/بازیابی گذرواژه (فارسی، راست‌به‌چپ).
 */
export default function AuthShell({ title, description, children, footer }) {
  return (
    <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-brand-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <Logo variant="light" />
          <h1 className="mt-12 text-2xl font-extrabold leading-relaxed">
            پنل مدیریت
            <br />
            کلینیک آفتاب
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-8 text-white/60">
            مدیریت نوبت‌ها، پزشکان، خدمات، برنامه کاری و محتوای سایت — بدون نیاز به دانش برنامه‌نویسی.
          </p>
        </div>

        <ul className="space-y-3 text-[11px] text-white/60">
          {[
            'بازیابی گذرواژه فقط از طریق ایمیل ثبت‌شده کارکنان انجام می‌شود.',
            'لینک بازیابی محدود به همان حساب و کوتاه‌مدت است.',
            'گذرواژه جدید هرگز در ایمیل ارسال نمی‌شود.',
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
            <h2 className="text-base font-extrabold text-brand-950">{title}</h2>
            {description && <p className="mt-1 text-[11px] leading-6 text-slate-500">{description}</p>}
            <div className="mt-5">{children}</div>
          </div>
          {footer && <div className="mt-4 text-center text-[11px] text-slate-400">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
