import PageHero from '@/components/site/PageHero';
import { getSettings } from '@/lib/data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'قوانین استفاده',
  description: 'شرایط استفاده از وب‌سایت و سامانه نوبت‌دهی آنلاین کلینیک هموطن بوکان.',
  alternates: { canonical: '/terms' },
};

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="قوانین"
        title="شرایط استفاده از سامانه"
        description="با استفاده از وب‌سایت و ثبت نوبت، شرایط زیر را می‌پذیرید."
        breadcrumb={[{ label: 'قوانین استفاده' }]}
      />

      <section className="section bg-white">
        <div className="container-page max-w-3xl">
          <div className="prose-fa">
            <h2 className="text-base font-extrabold text-brand-950">۱. ماهیت سامانه</h2>
            <p>
              این وب‌سایت برای معرفی خدمات و ثبت درخواست نوبت طراحی شده است. ثبت درخواست در سایت به معنی قطعی‌شدن
              نوبت نیست؛ نوبت پس از بررسی و تأیید مسئول پذیرش قطعی می‌شود.
            </p>

            <h2 className="text-base font-extrabold text-brand-950">۲. صحت اطلاعات</h2>
            <p>
              مسئولیت صحت نام و شماره موبایل واردشده بر عهده ثبت‌کننده است. در صورت وارد کردن اطلاعات نادرست، امکان
              پیگیری یا اطلاع‌رسانی نوبت وجود نخواهد داشت.
            </p>

            <h2 className="text-base font-extrabold text-brand-950">۳. تغییر یا لغو نوبت</h2>
            <p>
              کلینیک می‌تواند در صورت ضرورت، زمان نوبت را تغییر دهد یا آن را لغو کند. در این حالت تلاش می‌شود از طریق
              شماره تماس ثبت‌شده اطلاع‌رسانی شود. مراجعه‌کننده نیز در صورت عدم امکان حضور، بهتر است در اسرع وقت
              هماهنگ کند.
            </p>

            <h2 className="text-base font-extrabold text-brand-950">۴. محتوای سایت</h2>
            <p>
              محتوای معرفی خدمات و تجهیزات، پس از تأیید مدیریت منتشر می‌شود. تصاویر فعلی سایت تصویرسازی و نمونه هستند
              و به‌عنوان تصویر واقعی کلینیک یا دستگاه‌ها معرفی نمی‌شوند. اطلاعات پزشکان نمونه غیرواقعی است و در نسخه
              عمومی منتشر نمی‌شود.
            </p>

            <h2 className="text-base font-extrabold text-brand-950">۵. محدودیت مسئولیت</h2>
            <p>
              اطلاعات منتشرشده در سایت جنبه معرفی دارد و جایگزین مشاوره، تشخیص یا درمان پزشکی نیست. تصمیم‌گیری درمانی
              باید بر اساس ویزیت پزشک و بررسی مدارک انجام شود.
            </p>

            <h2 className="text-base font-extrabold text-brand-950">۶. استفاده مجاز</h2>
            <p>
              استفاده از سامانه برای ثبت نوبت‌های غیرواقعی، تلاش برای دسترسی غیرمجاز یا ارسال پیام‌های مزاحم ممنوع
              است. سامانه دارای محدودیت نرخ درخواست و ثبت گزارش ممیزی است.
            </p>

            <h2 className="text-base font-extrabold text-brand-950">۷. تماس</h2>
            <p>برای هر پرسش درباره این شرایط، با شماره {settings.phone} تماس بگیرید.</p>
          </div>
        </div>
      </section>
    </>
  );
}
