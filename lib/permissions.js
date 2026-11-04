export const PERMISSIONS = {
  dashboard: 'داشبورد',
  appointments: 'مشاهده نوبت‌ها',
  'appointments:manage': 'مدیریت و تأیید نوبت‌ها',
  schedules: 'برنامه کاری و ساعات',
  holidays: 'تعطیلات و مسدودی‌ها',
  doctors: 'مدیریت پزشکان',
  services: 'مدیریت خدمات',
  equipment: 'مدیریت تجهیزات',
  content: 'مدیریت محتوا و پرسش‌ها',
  gallery: 'مدیریت گالری',
  reviews: 'مدیریت نظرات',
  messages: 'پیام‌های تماس',
  users: 'مدیریت کارکنان و نقش‌ها',
  settings: 'تنظیمات کلینیک',
};

export const ROLE_LABELS = {
  super_admin: 'مدیر کل',
  receptionist: 'مسئول پذیرش',
  content_manager: 'مدیر محتوا',
};

export const ROLE_PERMISSIONS = {
  super_admin: Object.keys(PERMISSIONS),
  receptionist: ['dashboard', 'appointments', 'appointments:manage', 'schedules', 'holidays', 'messages'],
  content_manager: ['dashboard', 'doctors', 'services', 'equipment', 'content', 'gallery', 'reviews'],
};

export const ROLES = Object.keys(ROLE_LABELS);

export function permissionsForRole(role, overrides) {
  if (role === 'super_admin') return Object.keys(PERMISSIONS);
  if (Array.isArray(overrides) && overrides.length) return overrides;
  return ROLE_PERMISSIONS[role] || [];
}

export function can(role, permission, overrides) {
  if (!role) return false;
  if (role === 'super_admin') return true;
  return permissionsForRole(role, overrides).includes(permission);
}
