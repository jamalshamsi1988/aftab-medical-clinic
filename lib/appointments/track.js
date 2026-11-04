import { isSupabaseConfigured } from '../env';
import { createAnonClient } from '../supabase/server';
import { getPublicDb } from '../db';
import { getDoctorById, getServiceById } from '../data';
import { bookingError } from './errors';

/**
 * پیگیری نوبت با کد پیگیری و شماره موبایل.
 * فقط اطلاعات هماهنگی و وضعیت بازگردانده می‌شود؛ اطلاعات حساس نمایش داده نمی‌شود.
 */
export async function trackAppointment({ tracking_code, phone }) {
  const code = String(tracking_code || '').trim().toUpperCase();
  const normalizedPhone = String(phone || '').trim();

  if (isSupabaseConfigured) {
    try {
      const supabase = createAnonClient();
      const { data, error } = await supabase.rpc('track_appointment', {
        p_code: code,
        p_phone: normalizedPhone,
      });
      if (error) {
        console.error('[track] rpc:', error.message);
        return { ok: false, message: bookingError('SERVER_ERROR') };
      }
      if (!data || data.ok !== true) {
        return { ok: false, message: bookingError('INVALID_CREDENTIALS') };
      }
      return { ok: true, appointment: data.appointment, history: data.history || [] };
    } catch (error) {
      console.error('[track] unexpected:', error.message);
      return { ok: false, message: bookingError('SERVER_ERROR') };
    }
  }

  const db = await getPublicDb();
  const rows = await db.select('appointments', { match: { tracking_code: code } });
  const appointment = rows.find((row) => row.phone === normalizedPhone);
  if (!appointment) {
    return { ok: false, message: bookingError('INVALID_CREDENTIALS') };
  }

  const [service, doctor, history] = await Promise.all([
    getServiceById(appointment.service_id),
    appointment.doctor_id ? getDoctorById(appointment.doctor_id) : null,
    db.select('appointment_status_history', {
      match: { appointment_id: appointment.id },
      order: 'created_at',
      asc: true,
    }),
  ]);

  return {
    ok: true,
    appointment: {
      tracking_code: appointment.tracking_code,
      status: appointment.status,
      slot_start: appointment.slot_start,
      slot_end: appointment.slot_end,
      patient_name: appointment.patient_name,
      phone: appointment.phone,
      created_at: appointment.created_at,
      service_title: service?.title || '',
      doctor_name: doctor ? `${doctor.title_prefix || 'دکتر'} ${doctor.full_name}` : '',
    },
    history: history.map((row) => ({
      to_status: row.to_status,
      note: row.note || '',
      created_at: row.created_at,
    })),
  };
}
