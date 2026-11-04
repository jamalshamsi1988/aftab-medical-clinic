-- ===========================================================================
-- کلینیک آفتاب — داده‌های نمونه (Seed)
-- این داده‌ها صرفاً برای آزمایش امکانات هستند و به‌صورت پیش‌فرض
-- منتشر نمی‌شوند (is_published = false). پس از ورود مدیر کل،
-- اطلاعات واقعی جایگزین یا منتشر شود.
-- ===========================================================================

-- ------------------------------- تنظیمات --------------------------------
insert into public.clinic_settings (key, value, "group", type) values
  ('clinic_name', 'کلینیک آفتاب', 'general', 'text'),
  ('clinic_name_en', 'AFTAB MEDICAL CLINIC', 'general', 'text'),
  ('tagline', 'همراه شما در مسیر سلامت', 'general', 'text'),
  ('hero_title', 'کلینیک آفتاب؛ همراه شما در مسیر سلامت', 'home', 'text'),
  ('hero_subtitle', 'ارائه خدمات پزشکی و تصویربرداری با بهره‌گیری از فناوری‌های پیشرفته و کادر تخصصی در شهر بوکان.', 'home', 'textarea'),
  ('hero_image', '/images/hero-imaging.svg', 'home', 'image'),
  ('about_short', 'کلینیک آفتاب در بوکان، با تمرکز بر تصویربرداری پزشکی و خدمات درمانگاهی، فضایی آرام و منظم برای مراجعه‌کنندگان فراهم می‌کند.', 'home', 'textarea'),
  ('about_text', 'کلینیک آفتاب یک مرکز درمانگاهی و تصویربرداری پزشکی در شهر بوکان است که خدمات تصویربرداری و ویزیت پزشکان متخصص را در یک مجموعه یکجا ارائه می‌کند.

متن کامل معرفی پس از تأیید کارفرما در پنل مدیریت ثبت می‌شود.', 'home', 'textarea'),
  ('phone', '۰۴۴-۰۰۰۰۰۰۰۰', 'contact', 'text'),
  ('mobile', '', 'contact', 'text'),
  ('email', 'info@aftab-clinic.example', 'contact', 'text'),
  ('address', 'بوکان، استان آذربایجان غربی — نشانی دقیق پس از تأیید کارفرما در پنل مدیریت ثبت می‌شود.', 'contact', 'textarea'),
  ('map_url', '', 'contact', 'text'),
  ('instagram', '', 'social', 'text'),
  ('telegram', '', 'social', 'text'),
  ('whatsapp', '', 'social', 'text'),
  ('working_hours_summary', 'شنبه تا چهارشنبه: ۸:۰۰ تا ۲۰:۰۰ — پنجشنبه: ۸:۰۰ تا ۱۳:۰۰', 'general', 'text'),
  ('price_unit', 'تومان', 'general', 'text'),
  ('booking_lead_hours', '2', 'booking', 'number'),
  ('booking_max_days_ahead', '45', 'booking', 'number'),
  ('notice_text', 'برای دریافت نوبت، ثبت درخواست از طریق همین سایت کافی است؛ نوبت شما پس از تماس یا تأیید پذیرش نهایی می‌شود.', 'booking', 'textarea'),
  ('footer_note', 'کلینیک آفتاب — مرکز درمانگاهی و تصویربرداری پزشکی، بوکان', 'general', 'text')
on conflict (key) do nothing;

-- --------------------------- ساعات کاری کلینیک ---------------------------
insert into public.clinic_working_hours (weekday, is_closed, start_time, end_time, capacity, note) values
  (6, false, '08:00', '20:00', 1, ''),
  (0, false, '08:00', '20:00', 1, ''),
  (1, false, '08:00', '20:00', 1, ''),
  (2, false, '08:00', '20:00', 1, ''),
  (3, false, '08:00', '20:00', 1, ''),
  (4, false, '08:00', '13:00', 1, 'پنجشنبه‌ها فقط صبح'),
  (5, true, '08:00', '13:00', 1, 'جمعه‌ها تعطیل')
on conflict (weekday) do nothing;

-- -------------------------------- خدمات ----------------------------------
insert into public.services (slug, title, short_description, description, image_url, icon, duration_minutes, capacity_per_slot, price, requires_doctor, is_sample, is_published, sort_order) values
  ('mri', 'ام‌آر‌آی (MRI)', 'تصویربرداری دقیق از بافت‌های نرم با دستگاه ام‌آر‌آی و پذیرش نوبت‌دار.',
   'ام‌آر‌آی یکی از روش‌های تصویربرداری پزشکی است که با استفاده از میدان مغناطیسی و امواج رادیویی، تصاویری با جزئیات بالا از بافت‌های نرم بدن تهیه می‌کند. در کلینیک آفتاب، پذیرش این خدمت بر اساس نوبت قبلی انجام می‌شود.',
   '/images/service-mri.svg', 'scan', 30, 1, 0, false, true, false, 1),
  ('medical-imaging', 'تصویربرداری پزشکی', 'مجموعه خدمات تصویربرداری تشخیصی با تجهیزات به‌روز و کارشناسان مجرب.',
   'بخش تصویربرداری پزشکی کلینیک آفتاب، خدمات تشخیصی مورد نیاز پزشکان را در یک مجموعه متمرکز ارائه می‌کند.',
   '/images/service-imaging.svg', 'activity', 20, 1, 0, false, true, false, 2),
  ('radiology', 'رادیولوژی', 'عکس‌برداری تشخیصی با گزارش کارشناسان رادیولوژی.',
   'خدمات رادیولوژی برای بررسی استخوان‌ها، مفاصل و بخش‌های مختلف بدن انجام می‌شود.',
   '/images/service-radiology.svg', 'bone', 15, 2, 0, false, true, false, 3),
  ('specialist-visit', 'ویزیت پزشک متخصص', 'ویزیت و مشاوره پزشکان متخصص با نوبت قبلی.',
   'در بخش ویزیت تخصصی، مراجعه‌کنندگان می‌توانند با انتخاب پزشک و زمان مناسب، نوبت ویزیت دریافت کنند.',
   '/images/service-specialist.svg', 'stethoscope', 20, 1, 0, true, true, false, 4),
  ('clinic-services', 'خدمات درمانگاهی', 'خدمات درمانی سرپایی و پیگیری درمان با تیم درمانی کلینیک.',
   'خدمات درمانگاهی شامل ویزیت‌های سرپایی، پانسمان و پیگیری‌های درمانی است که با هماهنگی پذیرش انجام می‌شود.',
   '/images/service-clinic.svg', 'heart-pulse', 15, 1, 0, true, true, false, 5),
  ('ultrasound', 'سونوگرافی', 'سونوگرافی تشخیصی با دستگاه‌های به‌روز و گزارش تخصصی.',
   'سونوگرافی یک روش تصویربرداری بدون پرتو است که برای بررسی اندام‌های داخلی و بافت‌های نرم به کار می‌رود.',
   '/images/service-ultrasound.svg', 'waves', 20, 1, 0, false, true, false, 6)
on conflict (slug) do nothing;

-- -------------------------------- پزشکان ---------------------------------
insert into public.doctors (slug, title_prefix, full_name, specialty, bio, photo_url, is_sample, is_published, sort_order) values
  ('sample-radiology', 'دکتر', 'دکتر نمونه الف', 'رادیولوژی',
   'این پروفایل صرفاً برای آزمایش امکانات سایت ایجاد شده است و متعلق به پزشک واقعی نیست.',
   '/images/doctor-1.svg', true, false, 1),
  ('sample-orthopedics', 'دکتر', 'دکتر نمونه ب', 'ارتوپدی',
   'این پروفایل صرفاً برای آزمایش امکانات سایت ایجاد شده است و متعلق به پزشک واقعی نیست.',
   '/images/doctor-2.svg', true, false, 2),
  ('sample-neurology', 'دکتر', 'دکتر نمونه ج', 'مغز و اعصاب',
   'این پروفایل صرفاً برای آزمایش امکانات سایت ایجاد شده است و متعلق به پزشک واقعی نیست.',
   '/images/doctor-3.svg', true, false, 3),
  ('sample-internal', 'دکتر', 'دکتر نمونه د', 'داخلی',
   'این پروفایل صرفاً برای آزمایش امکانات سایت ایجاد شده است و متعلق به پزشک واقعی نیست.',
   '/images/doctor-4.svg', true, false, 4),
  ('sample-cardiology', 'دکتر', 'دکتر نمونه ه', 'قلب و عروق',
   'این پروفایل صرفاً برای آزمایش امکانات سایت ایجاد شده است و متعلق به پزشک واقعی نیست.',
   '/images/doctor-5.svg', true, false, 5)
on conflict (slug) do nothing;

-- ------------------------- ارتباط پزشک و خدمت ----------------------------
insert into public.doctor_services (doctor_id, service_id)
select d.id, s.id
from public.doctors d
join public.services s on s.slug in ('mri', 'medical-imaging')
where d.slug = 'sample-radiology'
on conflict do nothing;

insert into public.doctor_services (doctor_id, service_id)
select d.id, s.id
from public.doctors d
join public.services s on s.slug in ('specialist-visit', 'clinic-services')
where d.slug in ('sample-orthopedics', 'sample-internal')
on conflict do nothing;

insert into public.doctor_services (doctor_id, service_id)
select d.id, s.id
from public.doctors d
join public.services s on s.slug = 'specialist-visit'
where d.slug in ('sample-neurology', 'sample-cardiology')
on conflict do nothing;

-- ------------------------- ساعات حضور پزشکان -----------------------------
insert into public.doctor_schedules (doctor_id, weekday, start_time, end_time, capacity, is_active, note)
select d.id, v.weekday, v.start_time::time, v.end_time::time, 1, true, ''
from public.doctors d
join (values
  ('sample-radiology', 0, '09:00', '13:00'),
  ('sample-radiology', 2, '09:00', '13:00'),
  ('sample-radiology', 4, '09:00', '13:00'),
  ('sample-orthopedics', 6, '10:00', '14:00'),
  ('sample-orthopedics', 1, '10:00', '14:00'),
  ('sample-orthopedics', 3, '10:00', '14:00'),
  ('sample-neurology', 0, '16:00', '20:00'),
  ('sample-neurology', 1, '16:00', '20:00'),
  ('sample-neurology', 2, '16:00', '20:00'),
  ('sample-neurology', 3, '16:00', '20:00'),
  ('sample-internal', 1, '08:00', '12:00'),
  ('sample-internal', 3, '08:00', '12:00'),
  ('sample-internal', 6, '08:00', '12:00'),
  ('sample-cardiology', 0, '16:00', '19:00'),
  ('sample-cardiology', 3, '16:00', '19:00'),
  ('sample-cardiology', 4, '16:00', '19:00')
) as v(slug, weekday, start_time, end_time) on d.slug = v.slug
where not exists (
  select 1 from public.doctor_schedules ds
  where ds.doctor_id = d.id and ds.weekday = v.weekday and ds.start_time = v.start_time::time
);

-- ------------------------------- تجهیزات ---------------------------------
insert into public.clinic_equipment (slug, name, category, description, specs, uses, image_url, is_sample, is_published, sort_order) values
  ('mri-scanner', 'دستگاه ام‌آر‌آی (MRI)', 'تصویربرداری',
   'دستگاه ام‌آر‌آی کلینیک آفتاب برای تصویربرداری از بافت‌های نرم و بررسی‌های تشخیصی مورد استفاده قرار می‌گیرد.',
   'مشخصات فنی دقیق دستگاه پس از تأیید کارفرما در این بخش ثبت می‌شود.',
   'بررسی بافت‌های نرم، مفاصل، ستون فقرات و برخی بررسی‌های تخصصی.',
   '/images/equipment-mri.svg', true, false, 1),
  ('digital-radiography', 'سیستم رادیوگرافی دیجیتال', 'تصویربرداری',
   'سیستم رادیوگرافی برای تهیه تصاویر تشخیصی از استخوان‌ها و مفاصل استفاده می‌شود.',
   'مشخصات فنی پس از تأیید کارفرما ثبت می‌شود.',
   'عکس‌برداری تشخیصی از استخوان‌ها، مفاصل و قفسه سینه.',
   '/images/equipment-radiology.svg', true, false, 2),
  ('ultrasound-device', 'دستگاه سونوگرافی', 'تصویربرداری',
   'دستگاه سونوگرافی برای بررسی اندام‌های داخلی و بافت‌های نرم به کار می‌رود.',
   'مشخصات فنی پس از تأیید کارفرما ثبت می‌شود.',
   'بررسی اندام‌های داخلی و بافت‌های نرم.',
   '/images/equipment-ultrasound.svg', true, false, 3)
on conflict (slug) do nothing;

-- -------------------------- پرسش‌های متداول ------------------------------
insert into public.faqs (question, answer, is_published, sort_order) values
  ('برای دریافت نوبت آنلاین چه مراحلی لازم است؟',
   'خدمت، پزشک (در صورت نیاز)، تاریخ و ساعت را انتخاب کنید و اطلاعات تماس خود را وارد کنید. پس از ثبت، کد پیگیری دریافت می‌کنید.', false, 1),
  ('آیا ثبت نوبت به معنی قطعی شدن آن است؟',
   'خیر. نوبت ابتدا توسط مسئول پذیرش بررسی و سپس تأیید می‌شود.', false, 2),
  ('وضعیت نوبتم را چگونه پیگیری کنم؟',
   'از صفحه پیگیری نوبت، کد پیگیری و شماره موبایل خود را وارد کنید.', false, 3),
  ('اگر نتوانم در زمان نوبت حاضر شوم چه کنم؟',
   'در اسرع وقت با شماره تماس کلینیک هماهنگ کنید.', false, 4),
  ('چه مدارکی را همراه داشته باشم؟',
   'کارت ملی، برگه درخواست پزشک و تصاویر یا گزارش‌های قبلی مرتبط.', false, 5),
  ('آیا اطلاعات پزشکی من در فرم نوبت‌دهی پرسیده می‌شود؟',
   'خیر. فرم عمومی تنها اطلاعات هماهنگی را دریافت می‌کند.', false, 6)
on conflict do nothing;

-- -------------------------------- گالری ----------------------------------
insert into public.gallery (title, image_url, category, is_sample, is_published, sort_order) values
  ('فضای انتظار (تصویر نمونه)', '/images/gallery-1.svg', 'فضای کلینیک', true, false, 1),
  ('اتاق تصویربرداری (تصویر نمونه)', '/images/gallery-2.svg', 'تصویربرداری', true, false, 2),
  ('پذیرش و راهرو (تصویر نمونه)', '/images/gallery-3.svg', 'فضای کلینیک', true, false, 3),
  ('اتاق ویزیت (تصویر نمونه)', '/images/gallery-4.svg', 'ویزیت', true, false, 4)
on conflict do nothing;

-- -------------------------------- نظرات ----------------------------------
insert into public.reviews (patient_name, rating, comment, is_sample, is_published) values
  ('مراجعه‌کننده نمونه', 5, 'نوبت‌دهی آنلاین باعث شد بدون معطلی در کلینیک حاضر شوم. (متن نمونه)', true, false),
  ('مراجعه‌کننده نمونه', 4, 'فضای کلینیک آرام بود و مراحل تصویربرداری با توضیح کامل انجام شد. (متن نمونه)', true, false)
on conflict do nothing;
