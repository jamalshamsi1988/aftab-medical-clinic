import { getPublicDb, getStaffDb } from "./db";
import { SETTING_DEFAULTS } from "./constants";
import { isDemoMode, isSupabaseConfigured } from "./env";
import { createAnonClient } from "./supabase/server";

async function safeSelect(dbGetter, table, options = {}) {
  try {
    const db = await dbGetter();
    return await db.select(table, options);
  } catch (error) {
    console.error(`[data] ${table}:`, error.message);
    return [];
  }
}

const NOT_DELETED = (row) => !row.deleted_at;

/* ------------------------------- تنظیمات ------------------------------- */

export async function getSettings() {
  const rows = await safeSelect(getPublicDb, "clinic_settings", {
    order: "key",
    asc: true,
  });
  const settings = { ...SETTING_DEFAULTS };
  for (const row of rows) {
    if (row.key && row.value !== null && row.value !== undefined)
      settings[row.key] = row.value;
  }
  return settings;
}

export async function getSettingRows() {
  return safeSelect(getStaffDb, "clinic_settings", {
    order: "group",
    asc: true,
  });
}

/* -------------------------------- خدمات -------------------------------- */

export async function listServices({ includeUnpublished = false } = {}) {
  const rows = await safeSelect(getPublicDb, "services", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter(
    (row) => NOT_DELETED(row) && (includeUnpublished || row.is_published),
  );
}

export async function getServiceBySlug(slug) {
  const rows = await safeSelect(getPublicDb, "services", { match: { slug } });
  const service = rows.find((row) => NOT_DELETED(row));
  if (!service) return null;
  if (!isDemoMode && !service.is_published) return null;
  return service;
}

export async function getServiceById(id) {
  if (!id) return null;
  const rows = await safeSelect(getPublicDb, "services", { match: { id } });
  return rows.find((row) => NOT_DELETED(row)) || null;
}

/* -------------------------------- پزشکان -------------------------------- */

export async function listDoctors({
  includeUnpublished = false,
  staff = false,
} = {}) {
  const getter = staff ? getStaffDb : getPublicDb;
  const rows = await safeSelect(getter, "doctors", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter((row) => {
    if (!NOT_DELETED(row)) return false;
    if (includeUnpublished) return true;
    // در محیط واقعی، پزشکان نمونه هرگز در سایت عمومی نمایش داده نمی‌شوند.
    if (!isDemoMode && row.is_sample) return false;
    return row.is_published;
  });
}

export async function getDoctorBySlug(slug) {
  const rows = await safeSelect(getPublicDb, "doctors", { match: { slug } });
  const doctor = rows.find((row) => NOT_DELETED(row));
  if (!doctor) return null;
  if (!isDemoMode && (!doctor.is_published || doctor.is_sample)) return null;
  return doctor;
}

export async function getDoctorById(id) {
  if (!id) return null;
  const rows = await safeSelect(getPublicDb, "doctors", { match: { id } });
  return rows.find((row) => NOT_DELETED(row)) || null;
}

export async function listDoctorServices() {
  return safeSelect(getPublicDb, "doctor_services");
}

export async function listDoctorSchedules() {
  return safeSelect(getPublicDb, "doctor_schedules", {
    order: "weekday",
    asc: true,
  });
}

/* ------------------------------- تجهیزات ------------------------------- */

export async function listEquipment({ includeUnpublished = false } = {}) {
  const rows = await safeSelect(getPublicDb, "clinic_equipment", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter(
    (row) => NOT_DELETED(row) && (includeUnpublished || row.is_published),
  );
}

export async function getEquipmentBySlug(slug) {
  const rows = await safeSelect(getPublicDb, "clinic_equipment", {
    match: { slug },
  });
  const item = rows.find((row) => NOT_DELETED(row));
  if (!item) return null;
  if (!isDemoMode && !item.is_published) return null;
  return item;
}

/* ------------------------- محتوا (پرسش، نظر، گالری) ------------------------- */

export async function listFaqs({
  includeUnpublished = false,
  staff = false,
} = {}) {
  const getter = staff ? getStaffDb : getPublicDb;
  const rows = await safeSelect(getter, "faqs", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter((row) => includeUnpublished || row.is_published);
}

export async function listReviews({
  includeUnpublished = false,
  staff = false,
} = {}) {
  const getter = staff ? getStaffDb : getPublicDb;
  const rows = await safeSelect(getter, "reviews", {
    order: "created_at",
    asc: false,
  });
  return rows.filter((row) => includeUnpublished || row.is_published);
}

export async function listGallery({
  includeUnpublished = false,
  staff = false,
} = {}) {
  const getter = staff ? getStaffDb : getPublicDb;
  const rows = await safeSelect(getter, "gallery", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter(
    (row) => NOT_DELETED(row) && (includeUnpublished || row.is_published),
  );
}

/* -------------------------- برنامه کاری و تعطیلات -------------------------- */

export async function getWorkingHours() {
  return safeSelect(getPublicDb, "clinic_working_hours", {
    order: "weekday",
    asc: true,
  });
}

export async function getHolidays() {
  return safeSelect(getPublicDb, "clinic_holidays", {
    order: "holiday_date",
    asc: true,
  });
}

export async function getBlockedSlots() {
  return safeSelect(getPublicDb, "clinic_blocked_slots", {
    order: "blocked_date",
    asc: true,
  });
}

/* ------------------------------ پنل مدیریت ------------------------------ */

export async function listAppointmentsAdmin() {
  return safeSelect(getStaffDb, "appointments", {
    order: "slot_start",
    asc: false,
  });
}

export async function listDoctorsAdmin() {
  return listDoctors({ includeUnpublished: true, staff: true });
}

export async function listServicesAdmin() {
  const rows = await safeSelect(getStaffDb, "services", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter(NOT_DELETED);
}

export async function listEquipmentAdmin() {
  const rows = await safeSelect(getStaffDb, "clinic_equipment", {
    order: "sort_order",
    asc: true,
  });
  return rows.filter(NOT_DELETED);
}

export async function listFaqsAdmin() {
  return listFaqs({ includeUnpublished: true, staff: true });
}

export async function listGalleryAdmin() {
  return listGallery({ includeUnpublished: true, staff: true });
}

export async function listReviewsAdmin() {
  return listReviews({ includeUnpublished: true, staff: true });
}

export async function listHolidaysAdmin() {
  return safeSelect(getStaffDb, "clinic_holidays", {
    order: "holiday_date",
    asc: false,
  });
}

export async function listWorkingHoursAdmin() {
  return safeSelect(getStaffDb, "clinic_working_hours", {
    order: "weekday",
    asc: true,
  });
}

export async function listDoctorSchedulesAdmin() {
  return safeSelect(getStaffDb, "doctor_schedules", {
    order: "weekday",
    asc: true,
  });
}

export async function listContactMessages() {
  return safeSelect(getStaffDb, "contact_messages", {
    order: "created_at",
    asc: false,
  });
}

export async function listAuditLogs(limit = 50) {
  return safeSelect(getStaffDb, "audit_logs", {
    order: "created_at",
    asc: false,
    limit,
  });
}

export async function listStaff() {
  return safeSelect(getStaffDb, "user_roles", {
    order: "created_at",
    asc: false,
  });
}

export async function listProfiles() {
  return safeSelect(getStaffDb, "profiles");
}

/**
 * تعداد نوبت‌های فعال هر بازه زمانی برای یک خدمت/پزشک در یک تاریخ.
 * در حالت Supabase از تابع امن get_booked_slots استفاده می‌شود تا
 * جزئیات نوبت‌های دیگران برای مرورگر افشا نشود.
 */
export async function getBookedSlotCounts({
  serviceId,
  doctorId = null,
  dateISO,
}) {
  if (!serviceId || !dateISO) return {};
  if (!isSupabaseConfigured) {
    const rows = await safeSelect(getPublicDb, "appointments", {
      columns: "id, service_id, doctor_id, slot_start, status",
      match: { service_id: serviceId, doctor_id: doctorId || null },
      in: { status: ["pending", "confirmed"] },
    });
    const counts = {};
    for (const row of rows) {
      // کلید با toISOString یکسان‌سازی می‌شود تا با فرمت خروجی ساخت بازه‌ها مقایسه شود
      const key = row.slot_start ? new Date(row.slot_start).toISOString() : "";
      if (key) counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }

  try {
    const supabase = createAnonClient();
    const { data, error } = await supabase.rpc("get_booked_slots", {
      p_service_id: serviceId,
      p_doctor_id: doctorId || null,
      p_date: dateISO,
    });
    if (error) throw new Error(error.message);
    const counts = {};
    for (const row of data || []) {
      // یکسان‌سازی فرمت زمان (مثلاً +00:00 در برابر Z) با کلید سازنده بازه‌ها
      const key = row.slot_start ? new Date(row.slot_start).toISOString() : "";
      if (key) counts[key] = Number(row.used_count) || 0;
    }
    return counts;
  } catch (error) {
    console.error("[data] get_booked_slots:", error.message);
    return {};
  }
}
