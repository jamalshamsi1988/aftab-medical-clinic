'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { z } from 'zod';

import { getStaffDb } from '@/lib/db';
import { requireStaff } from '@/lib/auth';
import { logAudit } from '@/lib/audit';
import { DEMO_CREDENTIALS, SITE_URL, isDemoMode, isSupabaseConfigured } from '@/lib/env';
import { clientKey, rateLimit } from '@/lib/rate-limit';
import { DEMO_COOKIE, signDemoSession } from '@/lib/demo-session';
import { createSessionClient } from '@/lib/supabase/server';
import { createServiceClient } from '@/lib/supabase/admin';
import { APPOINTMENT_STATUS_KEYS } from '@/lib/constants';
import { CLINIC_SETTING_KEYS, CONTENT_KEYS, fieldMeta } from '@/lib/setting-fields';
import {
  doctorSchema,
  equipmentSchema,
  faqSchema,
  fieldErrors,
  gallerySchema,
  holidaySchema,
  reviewSchema,
  scheduleSchema,
  serviceSchema,
} from '@/lib/validation';
import { slugify } from '@/lib/utils';
import { addMinutesToTime, tehranDateTimeToISO } from '@/lib/jalali';
import { getDayAvailability } from '@/lib/appointments/slots';

const PUBLIC_PATHS = ['/', '/about', '/services', '/doctors', '/equipment', '/faq', '/contact', '/appointment'];
const MAX_TEXT = 20_000;

function refresh(paths = []) {
  for (const path of new Set(['/admin', ...paths, ...PUBLIC_PATHS])) {
    try {
      revalidatePath(path);
    } catch {
      // مسیرهای معتبر همیشه قابل بازاعتبارسنجی هستند؛ خطا نادیده گرفته می‌شود.
    }
  }
}

function stripUndefined(payload) {
  return Object.fromEntries(Object.entries(payload).filter(([, value]) => value !== undefined));
}

async function uniqueSlug(db, table, source, id) {
  const base = slugify(source || 'item') || `item-${Date.now().toString(36)}`;
  let candidate = base;
  for (let attempt = 2; attempt < 40; attempt += 1) {
    const rows = await db.select(table, { columns: 'id, slug', match: { slug: candidate } });
    if (!rows.some((row) => row.id !== id)) return candidate;
    candidate = `${base}-${attempt}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/**
 * ذخیره امن یک رکورد: بررسی مجوز، اعتبارسنجی، ثبت و گزارش ممیزی.
 */
async function persist({ table, permission, schema, values, transform, after, entity, action, paths = [], id }) {
  const session = await requireStaff(permission);

  const parsed = schema ? schema.safeParse(values || {}) : { success: true, data: values || {} };
  if (!parsed.success) {
    return { ok: false, message: 'لطفاً خطاهای فرم را اصلاح کنید.', errors: fieldErrors(parsed.error) };
  }

  try {
    const db = await getStaffDb();
    let payload = stripUndefined({ ...parsed.data });
    if (transform) payload = stripUndefined(await transform({ payload, db, id, values: values || {}, session }));

    const row = id ? await db.update(table, id, payload) : await db.insert(table, payload);

    if (after) await after({ db, row, values: values || {}, session });

    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action,
      entity,
      entityId: row?.id || id || null,
      details: { table },
    });

    refresh(paths);
    return { ok: true, message: 'تغییرات ذخیره شد.', row };
  } catch (error) {
    console.error('[admin persist]', table, error.message);
    const duplicate = /duplicate|unique|تکراری/i.test(error.message);
    return {
      ok: false,
      message: duplicate ? 'مقدار تکراری است؛ لطفاً مقدار دیگری وارد کنید.' : 'ذخیره اطلاعات انجام نشد. لطفاً دوباره تلاش کنید.',
    };
  }
}

async function softRemove({ table, permission, id, entity, action, paths }) {
  const session = await requireStaff(permission);
  try {
    const db = await getStaffDb();
    await db.update(table, id, { deleted_at: new Date().toISOString(), is_published: false });
    await logAudit({ actorId: session.user?.id, actorName: session.actorName, action, entity, entityId: id });
    refresh(paths);
    return { ok: true, message: 'مورد مورد نظر غیرفعال و از سایت حذف شد.' };
  } catch (error) {
    console.error('[admin softRemove]', error.message);
    return { ok: false, message: 'حذف انجام نشد.' };
  }
}

async function hardRemove({ table, permission, id, entity, action, paths }) {
  const session = await requireStaff(permission);
  try {
    const db = await getStaffDb();
    await db.remove(table, id);
    await logAudit({ actorId: session.user?.id, actorName: session.actorName, action, entity, entityId: id });
    refresh(paths);
    return { ok: true, message: 'مورد حذف شد.' };
  } catch (error) {
    console.error('[admin hardRemove]', error.message);
    return { ok: false, message: 'حذف انجام نشد.' };
  }
}

/* ========================================================================== */
/*                                   ورود                                     */
/* ========================================================================== */

export async function loginAction(formData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  if (!email || !password) {
    return { ok: false, message: 'ایمیل و گذرواژه را وارد کنید.' };
  }

  if (isDemoMode) {
    const validEmail = email.toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase();
    if (validEmail && password === DEMO_CREDENTIALS.password) {
      const store = await cookies();
      store.set(DEMO_COOKIE, signDemoSession({ userId: 'demo-admin', email, role: 'super_admin', name: 'مدیر پیش‌نمایش' }), {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 8 * 3600,
      });
      redirect('/admin');
    }
    return { ok: false, message: 'ایمیل یا گذرواژه نادرست است.' };
  }

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { ok: false, message: 'ایمیل یا گذرواژه نادرست است.' };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: roleRow } = await supabase
    .from('user_roles')
    .select('role, is_active')
    .eq('user_id', user?.id)
    .maybeSingle();

  if (!roleRow || roleRow.is_active === false) {
    await supabase.auth.signOut();
    return { ok: false, message: 'این حساب دسترسی به پنل مدیریت ندارد.' };
  }

  await logAudit({
    actorId: user.id,
    actorName: user.email,
    action: 'ورود به پنل مدیریت',
    entity: 'auth',
    details: { role: roleRow.role },
  });

  redirect('/admin');
}

/* ========================================================================== */
/*                            بازیابی گذرواژه                                 */
/* ========================================================================== */

const RESET_EMAIL_MESSAGE =
  'اگر این ایمیل به حساب کارکنان تعلق داشته باشد، لینک تعیین گذرواژه جدید به آن ارسال شد. صندوق ورودی و پوشه هرزنامه را بررسی کنید.';

/**
 * ارسال لینک بازیابی گذرواژه به ایمیل کارمند.
 * پاسخ همیشه یکسان است تا وجود یا نبود حساب لو نرود و از حملات شمارش کاربران جلوگیری شود.
 */
export async function requestPasswordResetAction(previous, formData) {
  const email = String(formData?.get('email') || '').trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, message: 'ایمیل معتبر وارد کنید.', email };
  }

  if (isDemoMode) {
    return {
      ok: false,
      message: 'بازیابی گذرواژه فقط پس از اتصال Supabase فعال می‌شود.',
      email,
    };
  }

  // محدودیت نرخ: حداکثر ۳ درخواست در هر ۱۰ دقیقه برای هر نشانی و هر IP.
  const requestHeaders = await headers();
  const byAddress = rateLimit(`reset:${email}`, { limit: 3, windowMs: 10 * 60 * 1000 });
  const byClient = rateLimit(clientKey({ headers: requestHeaders }, 'reset'), { limit: 10, windowMs: 10 * 60 * 1000 });

  if (!byAddress.allowed || !byClient.allowed) {
    return {
      ok: false,
      message: 'تعداد درخواست‌های بازیابی زیاد است. چند دقیقه بعد دوباره تلاش کنید.',
      email,
    };
  }

  try {
    const supabase = await createSessionClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${SITE_URL}/auth/callback?next=/admin/reset-password`,
    });

    if (error) {
      console.error('[auth reset]', error.message);
      if (error.status === 429) {
        return {
          ok: false,
          message: 'سرویس ایمیل موقتاً محدود شده است. چند دقیقه بعد دوباره تلاش کنید.',
          email,
        };
      }
    }
  } catch (error) {
    console.error('[auth reset]', error.message);
  }

  return { ok: true, message: RESET_EMAIL_MESSAGE, email };
}

const newPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'گذرواژه باید حداقل ۸ نویسه باشد.')
      .max(72, 'گذرواژه حداکثر ۷۲ نویسه است.')
      .refine((value) => /[A-Za-z\u0600-\u06FF]/.test(value) && /\d/.test(value), {
        message: 'گذرواژه باید هم حرف و هم رقم داشته باشد.',
      }),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: 'تکرار گذرواژه مطابق نیست.',
    path: ['confirm'],
  });

/** تعیین گذرواژه جدید پس از بازکردن لینک ایمیل (نشست بازیابی). */
export async function updatePasswordAction(previous, formData) {
  if (isDemoMode) {
    return { ok: false, message: 'این بخش در حالت پیش‌نمایش غیرفعال است.' };
  }

  const parsed = newPasswordSchema.safeParse({
    password: String(formData?.get('password') || ''),
    confirm: String(formData?.get('confirm') || ''),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message || 'گذرواژه معتبر نیست.', errors: fieldErrors(parsed.error) };
  }

  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: 'لینک بازیابی منقضی شده است. یک لینک تازه درخواست کنید.' };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    console.error('[auth update password]', error.message);
    return { ok: false, message: 'ثبت گذرواژه جدید انجام نشد. لینک را دوباره باز کنید یا گذرواژه دیگری انتخاب کنید.' };
  }

  await logAudit({
    actorId: user.id,
    actorName: user.email,
    action: 'تغییر گذرواژه از طریق بازیابی',
    entity: 'auth',
  });

  // اگر حساب نقش کارکنان ندارد، پس از تغییر گذرواژه نشست بسته می‌شود.
  const { data: roleRow } = await supabase.from('user_roles').select('role, is_active').eq('user_id', user.id).maybeSingle();
  if (!roleRow || roleRow.is_active === false) {
    await supabase.auth.signOut();
    return { ok: false, message: 'این حساب دسترسی به پنل مدیریت ندارد. با مدیر سامانه تماس بگیرید.' };
  }

  redirect('/admin?password=updated');
}

export async function logoutAction() {
  if (isDemoMode) {
    const store = await cookies();
    store.delete(DEMO_COOKIE);
  } else {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}

/* ========================================================================== */
/*                                  پزشکان                                    */
/* ========================================================================== */

async function doctorSave({ id, values }) {
  return persist({
    id,
    table: 'doctors',
    permission: 'doctors',
    entity: 'doctors',
    action: id ? 'ویرایش پزشک' : 'ایجاد پزشک',
    paths: ['/admin/doctors', '/doctors'],
    schema: doctorSchema,
    values,
    transform: async ({ payload, db }) => ({
      ...payload,
      slug: await uniqueSlug(db, 'doctors', payload.slug || payload.full_name, id),
      photo_url: payload.photo_url || '/images/placeholder.svg',
      is_published: Boolean(payload.is_published),
      is_sample: Boolean(payload.is_sample),
      sort_order: Number(payload.sort_order || 0),
    }),
    after: async ({ db, row, values: raw }) => {
      const serviceIds = Array.isArray(raw.service_ids) ? raw.service_ids.filter(Boolean) : [];
      await db.removeWhere('doctor_services', { doctor_id: row.id });
      if (serviceIds.length) {
        await db.insert(
          'doctor_services',
          serviceIds.map((serviceId) => ({ doctor_id: row.id, service_id: serviceId })),
        );
      }
    },
  });
}

export async function createDoctor(values) {
  return doctorSave({ values });
}

export async function updateDoctor(id, values) {
  return doctorSave({ id, values });
}

export async function deleteDoctor(id) {
  return softRemove({
    table: 'doctors',
    permission: 'doctors',
    id,
    entity: 'doctors',
    action: 'حذف پزشک',
    paths: ['/admin/doctors', '/doctors'],
  });
}

/* ========================================================================== */
/*                                  خدمات                                    */
/* ========================================================================== */

async function serviceSave({ id, values }) {
  return persist({
    id,
    table: 'services',
    permission: 'services',
    entity: 'services',
    action: id ? 'ویرایش خدمت' : 'ایجاد خدمت',
    paths: ['/admin/services', '/services'],
    schema: serviceSchema,
    values,
    transform: async ({ payload, db }) => ({
      ...payload,
      slug: await uniqueSlug(db, 'services', payload.slug || payload.title, id),
      image_url: payload.image_url || '/images/placeholder.svg',
      is_published: Boolean(payload.is_published),
      requires_doctor: Boolean(payload.requires_doctor),
      price: Number(payload.price || 0),
      capacity_per_slot: Number(payload.capacity_per_slot || 1),
      sort_order: Number(payload.sort_order || 0),
    }),
  });
}

export async function createService(values) {
  return serviceSave({ values });
}

export async function updateService(id, values) {
  return serviceSave({ id, values });
}

export async function deleteService(id) {
  return softRemove({
    table: 'services',
    permission: 'services',
    id,
    entity: 'services',
    action: 'حذف خدمت',
    paths: ['/admin/services', '/services'],
  });
}

/* ========================================================================== */
/*                                 تجهیزات                                    */
/* ========================================================================== */

async function equipmentSave({ id, values }) {
  return persist({
    id,
    table: 'clinic_equipment',
    permission: 'equipment',
    entity: 'clinic_equipment',
    action: id ? 'ویرایش تجهیز' : 'ایجاد تجهیز',
    paths: ['/admin/equipment', '/equipment'],
    schema: equipmentSchema,
    values,
    transform: async ({ payload, db }) => ({
      ...payload,
      slug: await uniqueSlug(db, 'clinic_equipment', payload.slug || payload.name, id),
      image_url: payload.image_url || '/images/placeholder.svg',
      is_published: Boolean(payload.is_published),
      is_sample: Boolean(payload.is_sample),
      sort_order: Number(payload.sort_order || 0),
    }),
  });
}

export async function createEquipment(values) {
  return equipmentSave({ values });
}

export async function updateEquipment(id, values) {
  return equipmentSave({ id, values });
}

export async function deleteEquipment(id) {
  return softRemove({
    table: 'clinic_equipment',
    permission: 'equipment',
    id,
    entity: 'clinic_equipment',
    action: 'حذف تجهیز',
    paths: ['/admin/equipment', '/equipment'],
  });
}

/* ========================================================================== */
/*                            پرسش‌ها، گالری، نظرات                          */
/* ========================================================================== */

async function faqSave({ id, values }) {
  return persist({
    id,
    table: 'faqs',
    permission: 'content',
    entity: 'faqs',
    action: id ? 'ویرایش پرسش' : 'ایجاد پرسش',
    paths: ['/admin/content', '/faq'],
    schema: faqSchema,
    values,
    transform: async ({ payload }) => ({
      ...payload,
      is_published: Boolean(payload.is_published),
      sort_order: Number(payload.sort_order || 0),
    }),
  });
}

export async function createFaq(values) {
  return faqSave({ values });
}

export async function updateFaq(id, values) {
  return faqSave({ id, values });
}

export async function deleteFaq(id) {
  return hardRemove({
    table: 'faqs',
    permission: 'content',
    id,
    entity: 'faqs',
    action: 'حذف پرسش',
    paths: ['/admin/content', '/faq'],
  });
}

async function gallerySave({ id, values }) {
  return persist({
    id,
    table: 'gallery',
    permission: 'gallery',
    entity: 'gallery',
    action: id ? 'ویرایش تصویر گالری' : 'افزودن تصویر گالری',
    paths: ['/admin/gallery', '/about'],
    schema: gallerySchema,
    values,
    transform: async ({ payload }) => ({
      ...payload,
      is_published: Boolean(payload.is_published),
      is_sample: Boolean(payload.is_sample),
      sort_order: Number(payload.sort_order || 0),
    }),
  });
}

export async function createGalleryItem(values) {
  return gallerySave({ values });
}

export async function updateGalleryItem(id, values) {
  return gallerySave({ id, values });
}

export async function deleteGalleryItem(id) {
  return softRemove({
    table: 'gallery',
    permission: 'gallery',
    id,
    entity: 'gallery',
    action: 'حذف تصویر گالری',
    paths: ['/admin/gallery', '/about'],
  });
}

async function reviewSave({ id, values }) {
  return persist({
    id,
    table: 'reviews',
    permission: 'reviews',
    entity: 'reviews',
    action: id ? 'ویرایش نظر' : 'افزودن نظر',
    paths: ['/admin/reviews', '/about'],
    schema: reviewSchema,
    values,
    transform: async ({ payload }) => ({
      ...payload,
      rating: Number(payload.rating || 5),
      is_published: Boolean(payload.is_published),
      is_sample: Boolean(payload.is_sample),
    }),
  });
}

export async function createReview(values) {
  return reviewSave({ values });
}

export async function updateReview(id, values) {
  return reviewSave({ id, values });
}

export async function deleteReview(id) {
  return hardRemove({
    table: 'reviews',
    permission: 'reviews',
    id,
    entity: 'reviews',
    action: 'حذف نظر',
    paths: ['/admin/reviews', '/about'],
  });
}

/* ========================================================================== */
/*                          تعطیلات، برنامه کاری، مسدودی                      */
/* ========================================================================== */

async function holidaySave({ id, values }) {
  return persist({
    id,
    table: 'clinic_holidays',
    permission: 'holidays',
    entity: 'clinic_holidays',
    action: id ? 'ویرایش تعطیلی' : 'ایجاد تعطیلی',
    paths: ['/admin/holidays', '/admin/schedules', '/appointment'],
    schema: holidaySchema,
    values,
    transform: async ({ payload }) => ({
      ...payload,
      is_closed: Boolean(payload.is_closed),
      is_full_day: payload.is_full_day === undefined ? true : Boolean(payload.is_full_day),
      start_time: payload.is_full_day === false && payload.start_time ? payload.start_time : null,
      end_time: payload.is_full_day === false && payload.end_time ? payload.end_time : null,
    }),
  });
}

export async function createHoliday(values) {
  return holidaySave({ values });
}

export async function updateHoliday(id, values) {
  return holidaySave({ id, values });
}

export async function deleteHoliday(id) {
  return hardRemove({
    table: 'clinic_holidays',
    permission: 'holidays',
    id,
    entity: 'clinic_holidays',
    action: 'حذف تعطیلی',
    paths: ['/admin/holidays', '/admin/schedules', '/appointment'],
  });
}

async function scheduleSave({ id, values }) {
  return persist({
    id,
    table: 'doctor_schedules',
    permission: 'schedules',
    entity: 'doctor_schedules',
    action: id ? 'ویرایش برنامه پزشک' : 'افزودن برنامه پزشک',
    paths: ['/admin/schedules', '/doctors'],
    schema: scheduleSchema,
    values,
    transform: async ({ payload }) => ({
      ...payload,
      weekday: Number(payload.weekday),
      capacity: Number(payload.capacity || 1),
      is_active: payload.is_active === undefined ? true : Boolean(payload.is_active),
    }),
  });
}

export async function createDoctorSchedule(values) {
  return scheduleSave({ values });
}

export async function updateDoctorSchedule(id, values) {
  return scheduleSave({ id, values });
}

export async function deleteDoctorSchedule(id) {
  return hardRemove({
    table: 'doctor_schedules',
    permission: 'schedules',
    id,
    entity: 'doctor_schedules',
    action: 'حذف برنامه پزشک',
    paths: ['/admin/schedules', '/doctors'],
  });
}

const blockedSlotSchema = z.object({
  blocked_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'تاریخ را انتخاب کنید'),
  start_time: z.string().regex(/^\d{2}:\d{2}$/, 'ساعت شروع را وارد کنید'),
  end_time: z.string().regex(/^\d{2}:\d{2}$/, 'ساعت پایان را وارد کنید'),
  doctor_id: z.string().uuid().nullable().optional(),
  reason: z.string().trim().max(200).optional().transform((v) => v || ''),
});

async function blockedSlotSave({ id, values }) {
  return persist({
    id,
    table: 'clinic_blocked_slots',
    permission: 'schedules',
    entity: 'clinic_blocked_slots',
    action: id ? 'ویرایش بازه مسدود' : 'مسدودسازی بازه',
    paths: ['/admin/schedules', '/appointment'],
    schema: blockedSlotSchema,
    values,
    transform: async ({ payload }) => ({ ...payload, doctor_id: payload.doctor_id || null }),
  });
}

export async function createBlockedSlot(values) {
  return blockedSlotSave({ values });
}

export async function updateBlockedSlot(id, values) {
  return blockedSlotSave({ id, values });
}

export async function deleteBlockedSlot(id) {
  return hardRemove({
    table: 'clinic_blocked_slots',
    permission: 'schedules',
    id,
    entity: 'clinic_blocked_slots',
    action: 'حذف بازه مسدود',
    paths: ['/admin/schedules', '/appointment'],
  });
}

const workingHoursRowSchema = z.object({
  weekday: z.coerce.number().int().min(0).max(6),
  is_closed: z.coerce.boolean().optional(),
  start_time: z.string().regex(/^\d{2}:\d{2}$/),
  end_time: z.string().regex(/^\d{2}:\d{2}$/),
  note: z.string().max(200).optional(),
});

export async function saveWorkingHours(rows) {
  const session = await requireStaff('schedules');
  const list = Array.isArray(rows) ? rows : [];
  const parsedRows = [];
  for (const row of list) {
    const parsed = workingHoursRowSchema.safeParse(row);
    if (!parsed.success) return { ok: false, message: 'یکی از ردیف‌های ساعات کاری معتبر نیست.' };
    if (!parsed.data.is_closed && parsed.data.end_time <= parsed.data.start_time) {
      return { ok: false, message: 'در هر ردیف، ساعت پایان باید بعد از ساعت شروع باشد.' };
    }
    parsedRows.push(parsed.data);
  }

  try {
    const db = await getStaffDb();
    const existing = await db.select('clinic_working_hours', { columns: 'id, weekday' });
    const byWeekday = new Map(existing.map((row) => [Number(row.weekday), row.id]));
    for (const row of parsedRows) {
      const payload = {
        weekday: row.weekday,
        is_closed: Boolean(row.is_closed),
        start_time: row.start_time,
        end_time: row.end_time,
        note: row.note || '',
      };
      if (byWeekday.has(row.weekday)) await db.update('clinic_working_hours', byWeekday.get(row.weekday), payload);
      else await db.insert('clinic_working_hours', payload);
    }
    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: 'ویرایش ساعات کاری',
      entity: 'clinic_working_hours',
    });
    refresh(['/admin/schedules', '/appointment']);
    return { ok: true, message: 'ساعات کاری ذخیره شد.' };
  } catch (error) {
    console.error('[admin working hours]', error.message);
    return { ok: false, message: 'ذخیره ساعات کاری انجام نشد.' };
  }
}

/* ========================================================================== */
/*                            محتوا و تنظیمات                                 */
/* ========================================================================== */

async function persistSettings({ values, allowedKeys, permission, action, paths }) {
  const session = await requireStaff(permission);
  const allowed = new Set(allowedKeys);
  const entries = Object.entries(values || {}).filter(([key]) => allowed.has(key));

  if (!entries.length) return { ok: false, message: 'تغییری برای ذخیره وجود ندارد.' };

  try {
    const db = await getStaffDb();
    const existing = await db.select('clinic_settings', { columns: 'id,key' });
    const byKey = new Map(existing.map((row) => [row.key, row.id]));

    for (const [key, value] of entries) {
      const meta = fieldMeta(key);
      const text = value === null || value === undefined ? '' : String(value).slice(0, MAX_TEXT);
      if (byKey.has(key)) {
        await db.update('clinic_settings', byKey.get(key), { value: text });
      } else {
        await db.insert('clinic_settings', { key, value: text, group: meta.group, type: meta.type, label: meta.label });
      }
    }

    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action,
      entity: 'clinic_settings',
      details: { keys: entries.map(([key]) => key) },
    });
    refresh(paths);
    return { ok: true, message: 'تغییرات ذخیره شد.' };
  } catch (error) {
    console.error('[admin settings]', error.message);
    return { ok: false, message: 'ذخیره تنظیمات انجام نشد.' };
  }
}

export async function updateSiteContent(values) {
  return persistSettings({
    values,
    allowedKeys: CONTENT_KEYS,
    permission: 'content',
    action: 'ویرایش محتوای سایت',
    paths: ['/admin/content', '/about'],
  });
}

export async function updateClinicSettings(values) {
  return persistSettings({
    values,
    allowedKeys: CLINIC_SETTING_KEYS,
    permission: 'settings',
    action: 'ویرایش تنظیمات کلینیک',
    paths: ['/admin/settings'],
  });
}

/* ========================================================================== */
/*                                  نوبت‌ها                                   */
/* ========================================================================== */

export async function updateAppointmentStatus({ id, status, note = '' }) {
  const session = await requireStaff('appointments:manage');
  if (!id || !APPOINTMENT_STATUS_KEYS.includes(status)) {
    return { ok: false, message: 'وضعیت انتخاب‌شده معتبر نیست.' };
  }

  try {
    const db = await getStaffDb();
    const rows = await db.select('appointments', { match: { id } });
    const appointment = rows[0];
    if (!appointment) return { ok: false, message: 'نوبت یافت نشد.' };
    if (appointment.status === status && !note) {
      return { ok: false, message: 'وضعیت نوبت تغییری نکرده است.' };
    }

    const patch = { status };
    const safeNote = String(note || '').slice(0, 500);
    if (safeNote) patch.staff_note = safeNote;
    if (status === 'confirmed') patch.confirmed_at = new Date().toISOString();
    if (status === 'cancelled') patch.cancelled_at = new Date().toISOString();
    if (status === 'pending') {
      patch.confirmed_at = null;
      patch.cancelled_at = null;
    }

    await db.update('appointments', id, patch);

    // در Supabase، تریگر پایگاه داده تغییر وضعیت را در تاریخچه ثبت می‌کند.
    if (isDemoMode) {
      await db.insert('appointment_status_history', {
        appointment_id: id,
        from_status: appointment.status,
        to_status: status,
        changed_by: null,
        actor_name: session.actorName,
        note: safeNote || 'تغییر وضعیت توسط پذیرش',
      });
    } else if (safeNote) {
      await db.insert('appointment_status_history', {
        appointment_id: id,
        from_status: appointment.status,
        to_status: status,
        actor_name: session.actorName,
        note: `یادداشت: ${safeNote}`,
      });
    }

    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: `تغییر وضعیت نوبت به ${status}`,
      entity: 'appointments',
      entityId: id,
    });

    refresh(['/admin/appointments']);
    return { ok: true, message: 'وضعیت نوبت به‌روزرسانی شد.' };
  } catch (error) {
    console.error('[admin appointment status]', error.message);
    return { ok: false, message: 'به‌روزرسانی نوبت انجام نشد.' };
  }
}

export async function saveAppointmentNote({ id, note }) {
  const session = await requireStaff('appointments:manage');
  if (!id) return { ok: false, message: 'نوبت مشخص نیست.' };
  try {
    const db = await getStaffDb();
    await db.update('appointments', id, { staff_note: String(note || '').slice(0, 500) });
    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: 'ثبت یادداشت داخلی نوبت',
      entity: 'appointments',
      entityId: id,
    });
    refresh(['/admin/appointments']);
    return { ok: true, message: 'یادداشت داخلی ذخیره شد.' };
  } catch (error) {
    console.error('[admin appointment note]', error.message);
    return { ok: false, message: 'ذخیره یادداشت انجام نشد.' };
  }
}

export async function rescheduleAppointment({ id, dateISO, time }) {
  const session = await requireStaff('appointments:manage');
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateISO || '')) || !/^\d{2}:\d{2}$/.test(String(time || ''))) {
    return { ok: false, message: 'تاریخ یا ساعت انتخاب‌شده معتبر نیست.' };
  }

  try {
    const db = await getStaffDb();
    const rows = await db.select('appointments', { match: { id } });
    const appointment = rows[0];
    if (!appointment) return { ok: false, message: 'نوبت یافت نشد.' };
    if (appointment.status === 'cancelled') {
      return { ok: false, message: 'نوبت لغوشده قابل زمان‌بندی مجدد نیست.' };
    }

    const services = await db.select('services', { match: { id: appointment.service_id } });
    const service = services[0];
    if (!service) return { ok: false, message: 'خدمت مرتبط با نوبت یافت نشد.' };

    const availability = await getDayAvailability({
      serviceId: appointment.service_id,
      doctorId: appointment.doctor_id || null,
      dateISO,
    });

    const target = availability.slots.find((slot) => slot.time === time);
    if (!target) {
      return { ok: false, message: availability.reason || 'این ساعت در برنامه کاری وجود ندارد.' };
    }
    const sameSlot = appointment.slot_start === target.startsAt;
    if (!sameSlot && target.remaining <= 0) {
      return { ok: false, message: 'ظرفیت این بازه تکمیل است. زمان دیگری انتخاب کنید.' };
    }

    const slotEnd = tehranDateTimeToISO(dateISO, addMinutesToTime(time, service.duration_minutes));
    await db.update('appointments', id, { slot_start: target.startsAt, slot_end: slotEnd });

    await db.insert('appointment_status_history', {
      appointment_id: id,
      from_status: appointment.status,
      to_status: appointment.status,
      changed_by: null,
      actor_name: session.actorName,
      note: 'زمان نوبت تغییر کرد',
    });

    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: 'تغییر زمان نوبت',
      entity: 'appointments',
      entityId: id,
      details: { dateISO, time },
    });

    refresh(['/admin/appointments']);
    return { ok: true, message: 'زمان نوبت تغییر کرد.' };
  } catch (error) {
    console.error('[admin reschedule]', error.message);
    return { ok: false, message: 'تغییر زمان نوبت انجام نشد.' };
  }
}

/* ========================================================================== */
/*                          پیام‌های تماس و کارکنان                           */
/* ========================================================================== */

export async function updateMessageStatus({ id, status }) {
  const session = await requireStaff('messages');
  if (!['new', 'read', 'archived'].includes(status)) {
    return { ok: false, message: 'وضعیت معتبر نیست.' };
  }
  try {
    const db = await getStaffDb();
    await db.update('contact_messages', id, { status });
    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: `تغییر وضعیت پیام به ${status}`,
      entity: 'contact_messages',
      entityId: id,
    });
    refresh(['/admin/messages']);
    return { ok: true, message: 'وضعیت پیام به‌روزرسانی شد.' };
  } catch (error) {
    console.error('[admin message]', error.message);
    return { ok: false, message: 'به‌روزرسانی پیام انجام نشد.' };
  }
}

const staffSchema = z.object({
  email: z
    .string()
    .trim()
    .min(5, 'ایمیل را وارد کنید')
    .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'ایمیل معتبر نیست'),
  full_name: z.string().trim().min(3, 'نام و نام خانوادگی را وارد کنید').max(80),
  password: z.string().min(8, 'گذرواژه باید حداقل ۸ نویسه باشد'),
  role: z.enum(['super_admin', 'receptionist', 'content_manager']),
});

export async function createStaffAccount(values) {
  const session = await requireStaff('users');

  if (!isSupabaseConfigured) {
    return {
      ok: false,
      message: 'ساخت حساب کارکنان فقط پس از اتصال Supabase فعال می‌شود. پس از تنظیم متغیرهای محیطی دوباره تلاش کنید.',
    };
  }

  const parsed = staffSchema.safeParse(values || {});
  if (!parsed.success) {
    return { ok: false, message: 'اطلاعات واردشده معتبر نیست.', errors: fieldErrors(parsed.error) };
  }

  try {
    const service = createServiceClient();
    const { data, error } = await service.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.password,
      email_confirm: true,
      user_metadata: { full_name: parsed.data.full_name },
    });
    if (error) {
      return { ok: false, message: `ساخت حساب انجام نشد: ${error.message}` };
    }

    const db = await getStaffDb();
    await db.insert('profiles', { id: data.user.id, full_name: parsed.data.full_name, email: parsed.data.email });
    await db.insert('user_roles', { user_id: data.user.id, role: parsed.data.role, is_active: true, permissions: [] });

    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: 'ایجاد حساب کارمند',
      entity: 'user_roles',
      details: { email: parsed.data.email, role: parsed.data.role },
    });

    refresh(['/admin/users']);
    return { ok: true, message: 'حساب کارمند ایجاد شد.' };
  } catch (error) {
    console.error('[admin staff create]', error.message);
    return { ok: false, message: 'ایجاد حساب کارمند انجام نشد.' };
  }
}

export async function updateStaffRole({ id, role, is_active }) {
  const session = await requireStaff('users');
  if (!['super_admin', 'receptionist', 'content_manager'].includes(role)) {
    return { ok: false, message: 'نقش انتخاب‌شده معتبر نیست.' };
  }
  try {
    const db = await getStaffDb();
    await db.update('user_roles', id, { role, is_active: Boolean(is_active) });
    await logAudit({
      actorId: session.user?.id,
      actorName: session.actorName,
      action: 'تغییر نقش کارمند',
      entity: 'user_roles',
      entityId: id,
      details: { role, is_active: Boolean(is_active) },
    });
    refresh(['/admin/users']);
    return { ok: true, message: 'نقش کارمند به‌روزرسانی شد.' };
  } catch (error) {
    console.error('[admin staff role]', error.message);
    return { ok: false, message: 'به‌روزرسانی نقش انجام نشد.' };
  }
}

export async function deleteStaffRole(id) {
  return hardRemove({
    table: 'user_roles',
    permission: 'users',
    id,
    entity: 'user_roles',
    action: 'حذف دسترسی کارمند',
    paths: ['/admin/users'],
  });
}

