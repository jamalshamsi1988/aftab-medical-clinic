import Link from 'next/link';
import { CalendarCheck, HelpCircle, Phone } from 'lucide-react';
import PageHero from '@/components/site/PageHero';
import FaqAccordion from '@/components/site/FaqAccordion';
import EmptyState from '@/components/ui/EmptyState';
import { getSettings, listFaqs } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'پرسش‌های متداول',
  description:
    'پاسخ پرسش‌های رایج درباره نوبت‌دهی آنلاین، مدارک لازم، پیگیری نوبت و خدمات کلینیک آفتاب بوکان.',
  alternates: { canonical: '/faq' },
};

export default async function FaqPage() {
  const [faqs, settings] = await Promise.all([listFaqs(), getSettings()]);

  const jsonLd =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }
      : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <PageHero
        eyebrow="پرسش‌های متداول"
        title="پاسخ پرسش‌های رایج"
        description="اگر پاسخ سؤال خود را پیدا نکردید، از فرم تماس با ما پیام بگذارید یا تلفنی هماهنگ کنید."
        breadcrumb={[{ label: 'پرسش‌های متداول' }]}
      />

      <section className="section bg-mist">
        <div className="container-page max-w-4xl">
          {faqs.length > 0 ? (
            <FaqAccordion items={faqs} />
          ) : (
            <EmptyState
              icon={HelpCircle}
              title="پرسشی ثبت نشده است"
              description="پرسش‌های متداول پس از تأیید مدیریت در این صفحه منتشر می‌شوند."
              action={
                <Link href="/contact" className="btn-outline">
                  ارسال پرسش
                </Link>
              }
            />
          )}

          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl bg-white p-6 text-center shadow-card sm:flex-row sm:text-start">
            <div>
              <h2 className="text-sm font-extrabold text-brand-950">پاسخ سؤال خود را نیافتید؟</h2>
              <p className="mt-1 text-[11px] leading-6 text-slate-500">
                برای هماهنگی نوبت یا پرسش درباره خدمات، با پذیرش تماس بگیرید.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <a href={`tel:${settings.phone}`} className="btn-outline !py-2 text-xs">
                <Phone size={15} aria-hidden />
                تماس
              </a>
              <Link href="/appointment" className="btn-primary !py-2 text-xs">
                <CalendarCheck size={15} aria-hidden />
                دریافت نوبت
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
