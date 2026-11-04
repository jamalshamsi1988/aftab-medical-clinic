import { z } from 'zod';
import { toEnDigits } from './digits';

const phoneRegex = /^09\d{9}$/;
const nationalIdRegex = /^\d{10}$/;

export const persianName = z
  .string()
  .trim()
  .min(3, 'نام و نام خانوادگی باید حداقل ۳ نویسه باشد')
  .max(80, 'نام و نام خانوادگی بیش از حد طولانی است')
  .refine((v) => /[\p{L}]/u.test(v), 'نام را با حروف وارد کنید');

export const iranPhone = z
  .string()
  .transform((v) => toEnDigits(v).replace(/[\s-]/g, ''))
  .refine((v) => phoneRegex.test(v), 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود');

export const nationalId = z
  .string()
  .optional()
  .transform((v) => toEnDigits(v || '').replace(/[\s-]/g, ''))
  .refine((v) => v === '' || nationalIdRegex.test(v), 'کد ملی باید ۱۰ رقم باشد');

export const appointmentInputSchema = z.object({
  service_id: z.string().min(1, 'خدمت را انتخاب کنید'),
  doctor_id: z.string().uuid('پزشک انتخاب‌شده معتبر نیست').nullable().optional(),
  slot_start: z.string().min(1, 'زمان نوبت را انتخاب کنید'),
  patient_name: persianName,
  phone: iranPhone,
  national_id: nationalId,
  notes: z
    .string()
    .trim()
    .max(500, 'توضیحات حداکثر ۵۰۰ نویسه است')
    .optional()
    .transform((v) => v || ''),
});

export const trackSchema = z.object({
  tracking_code: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase().replace(/\s/g, ''))
    .refine((v) => v.length >= 4 && v.length <= 20, 'کد پیگیری معتبر نیست'),
  phone: iranPhone,
});

export const contactSchema = z.object({
  full_name: persianName,
  phone: iranPhone,
  email: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => v || '')
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'ایمیل معتبر نیست'),
  subject: z.string().trim().max(120).optional().transform((v) => v || ''),
  message: z.string().trim().min(10, 'متن پیام باید حداقل ۱۰ نویسه باشد').max(1500, 'متن پیام بیش از حد طولانی است'),
});

export const doctorSchema = z.object({
  full_name: z.string().trim().min(3, 'نام پزشک را وارد کنید').max(80),
  specialty: z.string().trim().min(2, 'تخصص را وارد کنید').max(80),
  title_prefix: z.string().trim().max(20).optional().transform((v) => v || 'دکتر'),
  slug: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(2000).optional().transform((v) => v || ''),
  photo_url: z.string().trim().max(500).optional().transform((v) => v || ''),
  is_published: z.coerce.boolean().optional(),
  is_sample: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(3, 'عنوان خدمت را وارد کنید').max(120),
  slug: z.string().trim().max(80).optional(),
  short_description: z.string().trim().max(300).optional().transform((v) => v || ''),
  description: z.string().trim().max(3000).optional().transform((v) => v || ''),
  image_url: z.string().trim().max(500).optional().transform((v) => v || ''),
  duration_minutes: z.coerce.number().int().min(5, 'مدت خدمت حداقل ۵ دقیقه است').max(240),
  capacity_per_slot: z.coerce.number().int().min(1).max(20).optional(),
  price: z.coerce.number().int().min(0).optional(),
  requires_doctor: z.coerce.boolean().optional(),
  is_published: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const equipmentSchema = z.object({
  name: z.string().trim().min(2, 'نام دستگاه را وارد کنید').max(120),
  slug: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional().transform((v) => v || ''),
  description: z.string().trim().max(3000).optional().transform((v) => v || ''),
  specs: z.string().trim().max(2000).optional().transform((v) => v || ''),
  uses: z.string().trim().max(2000).optional().transform((v) => v || ''),
  image_url: z.string().trim().max(500).optional().transform((v) => v || ''),
  is_published: z.coerce.boolean().optional(),
  is_sample: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const faqSchema = z.object({
  question: z.string().trim().min(5, 'پرسش را وارد کنید').max(300),
  answer: z.string().trim().min(5, 'پاسخ را وارد کنید').max(2000),
  is_published: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2, 'عنوان تصویر را وارد کنید').max(120),
  image_url: z.string().trim().min(1, 'تصویر را انتخاب کنید').max(500),
  category: z.string().trim().max(60).optional().transform((v) => v || 'عمومی'),
  is_published: z.coerce.boolean().optional(),
  is_sample: z.coerce.boolean().optional(),
  sort_order: z.coerce.number().int().min(0).max(999).optional(),
});

export const reviewSchema = z.object({
  patient_name: z.string().trim().min(2, 'نام را وارد کنید').max(80),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'متن نظر را وارد کنید').max(1000),
  is_published: z.coerce.boolean().optional(),
  is_sample: z.coerce.boolean().optional(),
});

export const holidaySchema = z.object({
  holiday_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'تاریخ را انتخاب کنید'),
  title: z.string().trim().min(2, 'عنوان تعطیلی را وارد کنید').max(120),
  is_closed: z.coerce.boolean().optional(),
  is_full_day: z.coerce.boolean().optional(),
  start_time: z.string().optional().transform((v) => v || ''),
  end_time: z.string().optional().transform((v) => v || ''),
  note: z.string().trim().max(300).optional().transform((v) => v || ''),
});

export const scheduleSchema = z.object({
  doctor_id: z.string().uuid().nullable().optional(),
  weekday: z.coerce.number().int().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'ساعت شروع را وارد کنید'),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, 'ساعت پایان را وارد کنید'),
  capacity: z.coerce.number().int().min(1).max(20).optional(),
  is_active: z.coerce.boolean().optional(),
  note: z.string().trim().max(200).optional().transform((v) => v || ''),
});

export const roleSchema = z.object({
  user_id: z.string().uuid(),
  role: z.enum(['super_admin', 'receptionist', 'content_manager']),
  is_active: z.coerce.boolean().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().min(3, 'ایمیل را وارد کنید'),
  password: z.string().min(6, 'گذرواژه حداقل ۶ نویسه است'),
});

/** تبدیل خطاهای Zod به نقشه‌ی فیلد → پیام */
export function fieldErrors(error) {
  if (!error) return {};
  const map = {};
  for (const issue of error.issues || []) {
    const key = issue.path?.[0];
    if (key && !map[key]) map[key] = issue.message;
  }
  return map;
}
