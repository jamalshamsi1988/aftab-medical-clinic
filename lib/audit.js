import { getStaffDb } from './db';

/** ثبت رویداد در گزارش ممیزی؛ خطای ثبت، عملیات اصلی را متوقف نمی‌کند */
export async function logAudit({ actorId = null, actorName = '', action, entity, entityId = null, details = {} }) {
  try {
    const db = await getStaffDb();
    await db.insert('audit_logs', {
      user_id: actorId,
      actor_name: actorName || 'سیستم',
      action,
      entity,
      entity_id: entityId,
      details,
    });
  } catch (error) {
    console.error('[audit]', error.message);
  }
}
