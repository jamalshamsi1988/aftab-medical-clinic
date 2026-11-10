import Link from 'next/link';
import { ArrowLeft, CalendarCheck, Scan, ShieldAlert } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import SmartImage from '@/components/site/SmartImage';
import EmptyState from '@/components/ui/EmptyState';
import { listEquipment } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'تجهیزات پزشکی',
  description:
    'معرفی تجهیزات تصویربرداری کلینیک هموطن بوکان شامل دستگاه ام‌آر‌آی، رادیوگرافی دیجیتال و سونوگرافی.',
  alternates: { canonical: '/equipment' },
};

export default async function EquipmentPage() {
  const equipment = await listEquipment();

  return (
    <>
      <PageHero
        eyebrow="تجهیزات"
        title="تجهیزات تصویربرداری"
        description="معرفی تجهیزات بر اساس اطلاعات تأییدشده. مشخصات فنی دقیق تنها پس از تأیید کارفرما منتشر می‌شود."
        breadcrumb={[{ label: 'تجهیزات' }]}
      />

      <section className="section bg-mist">
        <div className="container-page">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {equipment.map((item) => (
              <Link key={item.id} href={`/equipment/${item.slug}`} className="card-hover group flex flex-col overflow-hidden">
                <div className="relative h-48 overflow-hidden">
                  <SmartImage
                    src={item.image_url}
                    alt={`تصویرسازی ${item.name}`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-brand-800">
                    {item.category || 'تجهیزات'}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-sm font-extrabold text-brand-950">{item.name}</h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs leading-6 text-slate-500">{item.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-700">
                    مشاهده جزئیات
                    <ArrowLeft size={14} aria-hidden />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {equipment.length === 0 && (
            <EmptyState
              icon={Scan}
              title="تجهیزاتی برای نمایش ثبت نشده است"
              description="معرفی تجهیزات پس از تأیید مدیر کل در این صفحه منتشر می‌شود."
              action={
                <Link href="/contact" className="btn-outline">
                  تماس با کلینیک
                </Link>
              }
            />
          )}

          <div className="mt-8 flex flex-col items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
            <ShieldAlert size={20} className="shrink-0 text-amber-700" aria-hidden />
            <p className="text-[11px] leading-6 text-amber-800">
              هیچ مشخصات فنی حدسی در این صفحه منتشر نمی‌شود. اطلاعات دستگاه‌ها و تصاویر واقعی، پس از تأیید کارفرما از
              پنل مدیریت به‌روزرسانی خواهد شد.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="container-page flex flex-col items-center justify-between gap-4 rounded-3xl bg-brand-950 p-8 text-center text-white sm:flex-row sm:text-start">
          <div>
            <h2 className="text-lg font-extrabold">برای تصویربرداری نوبت بگیرید</h2>
            <p className="mt-1 text-xs text-white/65">ثبت درخواست آنلاین و تأیید توسط پذیرش</p>
          </div>
          <Link href="/appointment" className="btn-sun">
            <CalendarCheck size={17} aria-hidden />
            دریافت نوبت
          </Link>
        </div>
      </section>
    </>
  );
}
