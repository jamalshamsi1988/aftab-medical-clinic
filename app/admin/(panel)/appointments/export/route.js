import { getStaffSession } from '@/lib/auth';
import { can } from '@/lib/permissions';
import { listAppointmentsAdmin, listDoctorsAdmin, listServicesAdmin } from '@/lib/data';
import { formatJalaliDate, formatJalaliTime } from '@/lib/jalali';
import { toCsv } from '@/lib/utils';
import { APPOINTMENT_STATUS, SOURCE_LABELS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getStaffSession();
  if (!session || !can(session.role, 'appointments', session.permissions)) {
    return new Response('دسترسی مجاز نیست', { status: 401 });
  }

  const [appointments, services, doctors] = await Promise.all([
    listAppointmentsAdmin(),
    listServicesAdmin(),
    listDoctorsAdmin(),
  ]);
  const serviceById = new Map(services.map((service) => [service.id, service]));
  const doctorById = new Map(doctors.map((doctor) => [doctor.id, doctor]));

  const header = [
    'کد پیگیری',
    'نام مراجعه‌کننده',
    'شماره تماس',
    'خدمت',
    'پزشک',
    'تاریخ نوبت',
    'ساعت نوبت',
    'وضعیت',
    'منبع',
    'تاریخ ثبت',
  ];

  const body = appointments.map((appointment) => [
    appointment.tracking_code,
    appointment.patient_name,
    appointment.phone,
    serviceById.get(appointment.service_id)?.title || '',
    appointment.doctor_id
      ? `${doctorById.get(appointment.doctor_id)?.title_prefix || 'دکتر'} ${doctorById.get(appointment.doctor_id)?.full_name || ''}`
      : '',
    formatJalaliDate(appointment.slot_start),
    formatJalaliTime(appointment.slot_start),
    APPOINTMENT_STATUS[appointment.status]?.label || appointment.status,
    SOURCE_LABELS[appointment.source] || appointment.source,
    formatJalaliDate(appointment.created_at),
  ]);

  const csv = `\uFEFF${toCsv([header, ...body])}`;
  const filename = `hamvatan-appointments-${new Date().toISOString().slice(0, 10)}.csv`;

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
