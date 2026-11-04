export const SETTING_GROUPS_LABELS = {
  home: 'محتوای صفحه اصلی و درباره ما',
  general: 'اطلاعات عمومی',
  contact: 'تماس و نشانی',
  booking: 'قواعد نوبت‌دهی',
  social: 'شبکه‌های اجتماعی',
};

export const SETTING_FIELDS = [
  // محتوای صفحات
  { key: 'hero_title', label: 'عنوان اصلی صفحه اصلی', group: 'home', type: 'text', span: 2, required: true },
  { key: 'hero_subtitle', label: 'زیرعنوان صفحه اصلی', group: 'home', type: 'textarea', span: 2 },
  { key: 'hero_image', label: 'تصویر اصلی (Hero)', group: 'home', type: 'image', span: 2, bucket: 'clinic-public' },
  { key: 'about_short', label: 'معرفی کوتاه کلینیک', group: 'home', type: 'textarea', span: 2 },
  { key: 'about_text', label: 'متن کامل معرفی (پاراگراف‌ها را با خط خالی جدا کنید)', group: 'home', type: 'textarea', span: 2, rows: 8 },
  { key: 'notice_text', label: 'متن اطلاعیه نوبت‌دهی', group: 'booking', type: 'textarea', span: 2 },

  // عمومی
  { key: 'clinic_name', label: 'نام کلینیک', group: 'general', type: 'text', required: true },
  { key: 'clinic_name_en', label: 'نام انگلیسی کلینیک', group: 'general', type: 'text' },
  { key: 'tagline', label: 'شعار کوتاه', group: 'general', type: 'text' },
  { key: 'working_hours_summary', label: 'خلاصه ساعات کاری (نمایش در هدر)', group: 'general', type: 'text' },
  { key: 'price_unit', label: 'واحد قیمت', group: 'general', type: 'select', options: ['تومان', 'ریال'] },
  { key: 'footer_note', label: 'متن پایین فوتر', group: 'general', type: 'text', span: 2 },

  // تماس
  { key: 'phone', label: 'شماره تلفن', group: 'contact', type: 'text' },
  { key: 'mobile', label: 'شماره همراه', group: 'contact', type: 'text' },
  { key: 'email', label: 'ایمیل', group: 'contact', type: 'text' },
  { key: 'address', label: 'نشانی', group: 'contact', type: 'textarea', span: 2 },
  { key: 'map_url', label: 'لینک نقشه', group: 'contact', type: 'text', span: 2 },

  // نوبت‌دهی
  { key: 'booking_lead_hours', label: 'حداقل فاصله مجاز تا نوبت (ساعت)', group: 'booking', type: 'number' },
  { key: 'booking_max_days_ahead', label: 'حداکثر روزهای آینده قابل رزرو', group: 'booking', type: 'number' },

  // شبکه‌های اجتماعی
  { key: 'instagram', label: 'اینستاگرام (لینک)', group: 'social', type: 'text' },
  { key: 'telegram', label: 'تلگرام (لینک)', group: 'social', type: 'text' },
  { key: 'whatsapp', label: 'واتس‌اپ (لینک)', group: 'social', type: 'text' },
];

export const CONTENT_KEYS = SETTING_FIELDS.filter((field) => field.group === 'home' || field.key === 'notice_text').map(
  (field) => field.key,
);

export const CLINIC_SETTING_KEYS = SETTING_FIELDS.filter((field) => field.group !== 'home' && field.key !== 'notice_text').map(
  (field) => field.key,
);

export function fieldsByGroup(group) {
  return SETTING_FIELDS.filter((field) => field.group === group);
}

export function fieldMeta(key) {
  return SETTING_FIELDS.find((field) => field.key === key) || { key, label: key, type: 'text', group: 'general' };
}
