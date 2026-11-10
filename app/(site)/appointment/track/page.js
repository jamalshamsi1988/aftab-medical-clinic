import Link from 'next/link';
import { CalendarCheck, ShieldCheck } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import TrackForm from '@/components/booking/TrackForm';

export const metadata = {
  title: 'پیگیری نوبت',
  description: 'با کد پیگیری و شماره موبایل، وضعیت نوبت خود را در کلینیک هموطن مشاهده کنید.',
  alternates: { canonical: '/appointment/track' },
};

export default function TrackPage() {
  return (
    <>
      <PageHero
        eyebrow="پیگیری"
        title="وضعیت نوبت خود را ببینید"
        description="کد پیگیری و شماره موبایلی که با آن نوبت ثبت کرده‌اید را وارد کنید."
        breadcrumb={[{ label: 'نوبت‌دهی', href: '/appointment' }, { label: 'پیگیری نوبت' }]}
      />

      <section className="section bg-mist">
        <div className="container-page max-w-3xl">
          <TrackForm />

          <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-start gap-2 text-[11px] leading-6 text-slate-600">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-tealish-600" aria-hidden />
              برای حفظ حریم خصوصی، فقط اطلاعات هماهنگی و وضعیت نوبت نمایش داده می‌شود.
            </p>
            <Link href="/appointment" className="btn-primary shrink-0 !py-2 text-xs">
              <CalendarCheck size={15} aria-hidden />
              ثبت نوبت جدید
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
