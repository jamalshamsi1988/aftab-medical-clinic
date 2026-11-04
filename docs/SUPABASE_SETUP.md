# راه‌اندازی Supabase

این سند مراحل اتصال پروژه به Supabase را به ترتیب شرح می‌دهد. تا زمانی که این مراحل انجام نشده باشد،
سایت در حالت پیش‌نمایش با داده‌های موقت (در حافظه) اجرا می‌شود.

## ۱. ساخت پروژه

1. در [supabase.com](https://supabase.com) یک پروژه جدید بسازید.
2. منطقه (Region) نزدیک به ایران را انتخاب کنید.
3. گذرواژه پایگاه داده را در جای امن نگه دارید.

## ۲. اجرای Migrationها

در داشبورد پروژه، **SQL Editor** را باز کنید و فایل‌ها را **به همین ترتیب** اجرا کنید:

| ترتیب | فایل | محتوا |
| --- | --- | --- |
| ۱ | `supabase/migrations/0001_schema.sql` | جدول‌ها، ایندکس‌ها، تریگرها |
| ۲ | `supabase/migrations/0002_functions_rls.sql` | نقش‌ها، RLS، RPCهای نوبت‌دهی |
| ۳ | `supabase/migrations/0003_storage.sql` | باکت‌های Storage و سیاست‌های آن |

هر فایل را کامل و یک‌بار اجرا کنید. اجرای دوباره `0001` بی‌خطر است (`if not exists`)، اما `0002` را
دوباره اجرا نکنید مگر پس از بازبینی.

### بررسی سریع پس از اجرا

```sql
-- باید ۱۸ جدول یا بیشتر ببینید
select table_name from information_schema.tables
where table_schema = 'public' order by table_name;

-- باید RLS روی جدول‌های حساس فعال باشد
select relname, relrowsecurity from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r';

-- باید توابع نوبت‌دهی وجود داشته باشند
select proname from pg_proc
where proname in ('create_appointment', 'track_appointment', 'get_booked_slots', 'current_staff_role');
```

## ۳. تنظیم متغیرهای محیطی

فایل `.env.example` را به `.env.local` کپی کنید:

```bash
cp .env.example .env.local
```

مقادیر را از **Project Settings → API** بردارید:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
NEXT_PUBLIC_CLINIC_SITE_URL=https://clinic-domain.ir
```

> کلید `service_role` تنها برای ساخت حساب کارکنان از پنل استفاده می‌شود و فقط در سرور خوانده می‌شود.
> آن را در مخزن گیت، پیام، اسکرین‌شات یا کد سمت مرورگر قرار ندهید.

پس از تنظیم، سرور را دوباره اجرا کنید. بنر «حالت پیش‌نمایش» باید ناپدید شود و ورود با حساب‌های
واقعی Supabase انجام شود.

## ۴. داده اولیه (اختیاری)

`supabase/seed.sql` شامل داده نمونه است. این داده‌ها با `is_sample = true` و `is_published = false`
ثبت می‌شوند و **در سایت عمومی نمایش داده نمی‌شوند**. اجرای آن برای تست داخلی مجاز است، اما برای
نسخه عمومی، اطلاعات واقعی را از پنل وارد کنید.

اگر فقط می‌خواهید ساختار را ببینید:

```sql
-- در SQL Editor
\i supabase/seed.sql   -- یا محتوای فایل را کپی و اجرا کنید
```

## ۵. Storage

Migration سوم این باکت‌ها را می‌سازد:

- `clinic-public` — تصاویر عمومی سایت
- `doctor-images` — عکس پزشکان
- `service-images` — تصاویر خدمات
- `equipment-images` — تصاویر تجهیزات
- `gallery-images` — گالری

سیاست‌ها به کارکنان دارای مجوز محتوا اجازه نوشتن می‌دهند و خواندن تصاویر منتشرشده عمومی است.
اگر باکت‌ها ساخته نشدند، در **Storage → New bucket** آن‌ها را با همین نام‌ها و دسترسی عمومی خواندن بسازید.

## ۶. احراز هویت

در **Authentication → Providers → Email** ورود با ایمیل و گذرواژه را فعال کنید.
برای محیط تولید:

- گزینه «Confirm email» را فعال نگه دارید.
- **Site URL** را به دامنه واقعی و **Redirect URLs** را به `https://<domain>/admin` محدود کنید.
- ورود عمومی (Sign up) از سایت وجود ندارد؛ حساب کارکنان فقط با کلید سرویس یا داشبورد ساخته می‌شود.

## ۷. استقرار

- متغیرهای محیطی را در پلتفرم میزبان (Vercel، Liara، سرور شخصی) تنظیم کنید.
- `SUPABASE_SERVICE_ROLE_KEY` را فقط در محیط سرور قرار دهید (نه با پیشوند `NEXT_PUBLIC_`).
- `NEXT_PUBLIC_CLINIC_SITE_URL` را با دامنه نهایی هم‌راست کنید تا Sitemap و Canonical درست باشند.
- پس از استقرار، یک بار ورود مدیر، یک بار رزرو نوبت و یک بار بارگذاری تصویر را آزمایش کنید.

## عیب‌یابی

| نشانه | علت احتمالی | راه‌حل |
| --- | --- | --- |
| بنر پیش‌نمایش باقی است | متغیرهای Supabase خوانده نشده‌اند | `.env.local` را بررسی و سرور را ری‌استارت کنید |
| «دسترسی مجاز نیست» در پنل | رکورد `user_roles` فعال نیست | طبق `docs/CREATE_ADMIN.md` نقش را ثبت کنید |
| خطای RLS هنگام ذخیره | نقش کاربر مجوز لازم را ندارد | نقش و ستون `permissions` را بررسی کنید |
| آپلود تصویر ناموفق | باکت یا سیاست Storage ساخته نشده | `0003_storage.sql` را اجرا کنید |
| «اتصال به پایگاه داده برقرار نشد» | خطای شبکه یا کلید نادرست | کلید anon و آدرس پروژه را بررسی کنید |
