import AppointmentsManager from '@/components/admin/AppointmentsManager';
import { requireStaff } from '@/lib/auth';
import { listAppointmentsAdmin, listDoctorsAdmin, listServicesAdmin } from '@/lib/data';
import { todayISO } from '@/lib/jalali';
import {
  updateAppointmentStatus,
  rescheduleAppointment,
  saveAppointmentNote,
} from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminAppointmentsPage() {
  const session = await requireStaff('appointments');
  const [appointments, services, doctors] = await Promise.all([
    listAppointmentsAdmin(),
    listServicesAdmin(),
    listDoctorsAdmin(),
  ]);

  const serviceById = new Map(services.map((service) => [service.id, service]));
  const doctorById = new Map(doctors.map((doctor) => [doctor.id, doctor]));

  const rows = appointments.map((appointment) => ({
    ...appointment,
    dateISO: todayISO(new Date(appointment.slot_start)),
    service_title: serviceById.get(appointment.service_id)?.title || '',
    doctor_name: appointment.doctor_id
      ? `${doctorById.get(appointment.doctor_id)?.title_prefix || 'دکتر'} ${doctorById.get(appointment.doctor_id)?.full_name || ''}`
      : '',
  }));

  const canManage = session.role === 'super_admin' || (session.permissions || []).includes('appointments:manage');

  return (
    <AppointmentsManager
      appointments={rows}
      services={services}
      doctors={doctors}
      canManage={canManage}
      actions={{
        updateStatus: updateAppointmentStatus,
        reschedule: rescheduleAppointment,
        saveNote: saveAppointmentNote,
      }}
    />
  );
}
