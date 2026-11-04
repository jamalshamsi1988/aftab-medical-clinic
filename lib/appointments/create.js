import { isSupabaseConfigured } from '../env';
import { createAnonClient } from '../supabase/server';
import { getPublicDb } from '../db';
import { getDayAvailability } from './slots';
import { getDoctorById, getServiceById } from '../data';
import { todayISO } from '../jalali';
import { generateTrackingCode } from '../utils';
import { bookingError } from './errors';

/** ثبت درخواست نوبت؛ در حالت Supabase اعتبارسنجی نهایی و اتمیک در RPC انجام می‌شود. */
export async function createAppointmentRequest(input) {
  const payload = {
    service_id: input.service_id,
    doctor_id: input.doctor_id || null,
    slot_start: new Date(input.slot_start).toISOString(),
    patient_name: input.patient_name,
    phone: input.phone,
    national_id: input.national_id || '',
    notes: input.notes || '',
  };

  if (isSupabaseConfigured) {
    try {
      const supabase = createAnonClient();
      const { data, error } = await supabase.rpc('create_appointment', {
        p_service_id: payload.service_id,
        p_doctor_id: payload.doctor_id,
        p_slot_start: payload.slot_start,
        p_patient_name: payload.patient_name,
        p_phone: payload.phone,
        p_national_id: payload.national_id,
        p_notes: payload.notes,
      });
      if (error) {
        console.error('[booking] rpc error:', error.message);
        return { ok: false, code: 'SERVER_ERROR', message: bookingError('SERVER_ERROR') };
      }
      const result = data || {};
      if (!result.ok) {
        return { ok: false, code: result.code || 'SERVER_ERROR', message: bookingError(result.code) };
      }
      return {
        ok: true,
        appointment: {
          id: result.appointment_id,
          tracking_code: result.tracking_code,
          slot_start: result.slot_start,
          slot_end: result.slot_end,
        },
      };
    } catch (error) {
      console.error('[booking] unexpected:', error.message);
      return { ok: false, code: 'SERVER_ERROR', message: bookingError('SERVER_ERROR') };
    }
  }

  /* ----------------------- حالت پیش‌نمایش (در حافظه) ----------------------- */

  const service = await getServiceById(payload.service_id);
  if (!service || !service.is_published) {
    return { ok: false, code: 'SERVICE_UNAVAILABLE', message: bookingError('SERVICE_UNAVAILABLE') };
  }
  if (service.requires_doctor && !payload.doctor_id) {
    return { ok: false, code: 'DOCTOR_REQUIRED', message: bookingError('DOCTOR_REQUIRED') };
  }
  if (payload.doctor_id) {
    const doctor = await getDoctorById(payload.doctor_id);
    if (!doctor || !doctor.is_published) {
      return { ok: false, code: 'DOCTOR_UNAVAILABLE', message: bookingError('DOCTOR_UNAVAILABLE') };
    }
  }

  const dateISO = todayISO(new Date(payload.slot_start));
  const availability = await getDayAvailability({
    serviceId: payload.service_id,
    doctorId: payload.doctor_id,
    dateISO,
  });
  const slot = availability.slots.find((item) => item.startsAt === payload.slot_start);
  if (!availability.isOpen || !slot) {
    return { ok: false, code: 'INVALID_SLOT', message: bookingError('INVALID_SLOT') };
  }
  if (slot.remaining <= 0) {
    return { ok: false, code: 'SLOT_FULL', message: bookingError('SLOT_FULL') };
  }

  const db = await getPublicDb();
  const existing = await db.select('appointments', {
    columns: 'id, tracking_code, phone, service_id, slot_start, status',
    match: { service_id: payload.service_id, slot_start: payload.slot_start },
    in: { status: ['pending', 'confirmed'] },
  });
  if (existing.some((row) => row.phone === payload.phone)) {
    return { ok: false, code: 'DUPLICATE', message: bookingError('DUPLICATE') };
  }
  const used = existing.filter((row) => (row.doctor_id || null) === payload.doctor_id).length;
  if (used >= slot.capacity) {
    return { ok: false, code: 'SLOT_FULL', message: bookingError('SLOT_FULL') };
  }

  let code = generateTrackingCode();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const clash = await db.select('appointments', { columns: 'id', match: { tracking_code: code } });
    if (!clash.length) break;
    code = generateTrackingCode();
  }

  const created = await db.insert('appointments', {
    tracking_code: code,
    service_id: payload.service_id,
    doctor_id: payload.doctor_id,
    slot_start: payload.slot_start,
    slot_end: slot.endsAt,
    patient_name: payload.patient_name,
    phone: payload.phone,
    national_id: payload.national_id,
    notes: payload.notes,
    status: 'pending',
    staff_note: '',
    source: 'website',
    confirmed_at: null,
    cancelled_at: null,
  });

  await db.insert('appointment_status_history', {
    appointment_id: created.id,
    from_status: null,
    to_status: 'pending',
    changed_by: null,
    actor_name: 'مراجعه‌کننده',
    note: 'ثبت درخواست از وب‌سایت',
  });

  return {
    ok: true,
    appointment: {
      id: created.id,
      tracking_code: created.tracking_code,
      slot_start: created.slot_start,
      slot_end: created.slot_end,
    },
  };
}
