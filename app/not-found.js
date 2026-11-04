import Link from 'next/link';
import Logo from '@/components/site/Logo';

export const metadata = { title: 'صفحه یافت نشد' };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-4 text-center">
      <Logo href={null} />
      <p className="mt-8 text-5xl font-black text-brand-200">۴۰۴</p>
      <h1 className="mt-3 text-lg font-extrabold text-brand-950">صفحه مورد نظر پیدا نشد</h1>
      <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
        ممکن است نشانی تغییر کرده باشد یا این صفحه حذف شده باشد. از لینک‌های زیر ادامه دهید.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn-primary !py-2 text-xs">
          صفحه اصلی
        </Link>
        <Link href="/services" className="btn-outline !py-2 text-xs">
          خدمات پزشکی
        </Link>
        <Link href="/appointment" className="btn-outline !py-2 text-xs">
          دریافت نوبت
        </Link>
        <Link href="/contact" className="btn-ghost !py-2 text-xs">
          تماس با ما
        </Link>
      </div>
    </div>
  );
}
