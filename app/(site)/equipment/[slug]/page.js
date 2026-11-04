import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarCheck, ListChecks, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import SmartImage from '@/components/site/SmartImage';
import { SampleBadge } from '@/components/ui/Badges';
import { getEquipmentBySlug, getSettings, listEquipment } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await getEquipmentBySlug(slug);
  if (!item) return { title: 'تجهیز یافت نشد' };
  return {
    title: item.name,
    description: item.description?.slice(0, 150),
    alternates: { canonical: `/equipment/${item.slug}` },
  };
}

export default async function EquipmentDetailPage({ params }) {
  const { slug } = await params;
  const [item, settings, all] = await Promise.all([getEquipmentBySlug(slug), getSettings(), listEquipment()]);
  if (!item) notFound();

  const others = all.filter((row) => row.id !== item.id).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow={item.category || 'تجهیزات'}
        title={item.name}
        description={item.description?.slice(0, 180)}
        breadcrumb={[{ label: 'تجهیزات', href: '/equipment' }, { label: item.name }]}
      />

      <section className="section bg-white">
        <div className="container-page grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <div className="overflow-hidden rounded-3xl border border-slate-100 shadow-card">
              <SmartImage
                src={item.image_url}
                alt={`تصویرسازی ${item.name}`}
                className="h-64 w-full object-cover sm:h-96"
              />
            </div>

            {item.is_sample && (
              <div className="mt-4">
                <SampleBadge text="محتوای نمونه" />
              </div>
            )}

            <div className="prose-fa mt-6">
              <p>{item.description}</p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="card p-5">
                <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-950">
                  <ListChecks size={17} className="text-tealish-600" aria-hidden />
                  مشخصات فنی
                </h2>
                <p className="mt-2 whitespace-pre-line text-xs leading-7 text-slate-600">{item.specs}</p>
              </div>
              <div className="card p-5">
                <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-950">
                  <ListChecks size={17} className="text-tealish-600" aria-hidden />
                  کاربردهای عمومی
                </h2>
                <p className="mt-2 whitespace-pre-line text-xs leading-7 text-slate-600">{item.uses}</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] leading-6 text-amber-800">
              تشخیص نهایی و تفسیر تصاویر همیشه بر عهده پزشک معالج است. اطلاعات فنی فقط پس از تأیید کارفرما
              به‌روزرسانی می‌شود.
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="card p-5">
              <h2 className="text-sm font-extrabold text-brand-950">دریافت نوبت تصویربرداری</h2>
              <p className="mt-2 text-[11px] leading-6 text-slate-500">
                برای این بخش، نوبت‌دهی آنلاین فعال است. زمان‌های آزاد بر اساس ظرفیت واقعی نمایش داده می‌شود.
              </p>
              <Link href="/appointment" className="btn-primary mt-4 w-full">
                <CalendarCheck size={16} aria-hidden />
                دریافت نوبت آنلاین
              </Link>
              <a href={`tel:${settings.phone}`} className="btn-outline mt-2 w-full">
                <Phone size={15} aria-hidden />
                تماس با پذیرش
              </a>
            </div>

            {others.length > 0 && (
              <div className="card p-5">
                <h2 className="text-sm font-extrabold text-brand-950">سایر تجهیزات</h2>
                <ul className="mt-3 space-y-2 text-xs">
                  {others.map((row) => (
                    <li key={row.id}>
                      <Link
                        href={`/equipment/${row.slug}`}
                        className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 transition hover:border-brand-200 hover:bg-brand-50/40"
                      >
                        <span className="text-slate-700">{row.name}</span>
                        <ArrowLeft size={13} className="text-slate-400" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link href="/equipment" className="btn-ghost w-full justify-start text-xs">
              <ArrowLeft size={14} aria-hidden />
              بازگشت به فهرست تجهیزات
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
