import Link from 'next/link';
import { CalendarOff } from 'lucide-react';
import ResourceManager from '@/components/admin/ResourceManager';
import WorkingHoursEditor from '@/components/admin/WorkingHoursEditor';
import { requireStaff } from '@/lib/auth';
import {
  getBlockedSlots as listBlockedSlots,
  listDoctorSchedulesAdmin,
  listDoctorsAdmin,
  listWorkingHoursAdmin,
} from '@/lib/data';
import {
  createDoctorSchedule,
  updateDoctorSchedule,
  deleteDoctorSchedule,
  createBlockedSlot,
  updateBlockedSlot,
  deleteBlockedSlot,
  saveWorkingHours,
} from '@/app/admin/actions';
import { WEEKDAYS } from '@/lib/jalali';
import { formatClock } from '@/lib/digits';

export const dynamic = 'force-dynamic';

const WEEKDAY_OPTIONS = WEEKDAYS.map((label, value) => ({ value: String(value), label }));

export default async function AdminSchedulesPage() {
  await requireStaff('schedules');
  const [workingHours, schedules, doctors, blocked] = await Promise.all([
    listWorkingHoursAdmin(),
    listDoctorSchedulesAdmin(),
    listDoctorsAdmin(),
    listBlockedSlots(),
  ]);

  const doctorOptions = doctors.map((doctor) => ({
    value: doctor.id,
    label: `${doctor.title_prefix || 'دکتر'} ${doctor.full_name}`,
  }));
  const doctorName = (id) => {
    const doctor = doctors.find((item) => item.id === id);
    return doctor ? `${doctor.title_prefix || 'دکتر'} ${doctor.full_name}` : '—';
  };

  const scheduleRows = schedules.map((row) => ({
    ...row,
    doctor_name: doctorName(row.doctor_id),
    weekday_label: WEEKDAYS[Number(row.weekday)],
    time_range: `${formatClock(row.start_time)} تا ${formatClock(row.end_time)}`,
  }));

  const blockedRows = blocked.map((row) => ({
    ...row,
    doctor_name: row.doctor_id ? doctorName(row.doctor_id) : 'همه پزشکان',
    time_range: `${formatClock(row.start_time)} تا ${formatClock(row.end_time)}`,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-brand-950">برنامه کاری</h1>
          <p className="mt-1 text-xs text-slate-500">
            ساعات کاری کلینیک، ساعات حضور پزشکان و بازه‌های مسدود، مبنای تولید ساعت‌های نوبت‌دهی هستند.
          </p>
        </div>
        <Link href="/admin/holidays" className="btn-outline !py-2 text-xs">
          <CalendarOff size={15} aria-hidden />
          مدیریت تعطیلات
        </Link>
      </div>

      <WorkingHoursEditor rows={workingHours} saveAction={saveWorkingHours} />

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <ResourceManager
          title="ساعات حضور پزشکان"
          description="برای هر پزشک و هر روز هفته، بازه حضور و ظرفیت را تعیین کنید. نوبت‌ها فقط در این بازه‌ها تولید می‌شوند."
          addLabel="افزودن بازه حضور"
          rows={scheduleRows}
          searchKeys={['doctor_name', 'weekday_label']}
          actions={{
            create: createDoctorSchedule,
            update: updateDoctorSchedule,
            remove: deleteDoctorSchedule,
          }}
          columns={[
            { key: 'doctor_name', label: 'پزشک' },
            { key: 'weekday_label', label: 'روز' },
            { key: 'time_range', label: 'ساعت' },
            { key: 'capacity', label: 'ظرفیت', type: 'number' },
            { key: 'is_active', label: 'فعال', type: 'bool' },
          ]}
          fields={[
            {
              name: 'doctor_id',
              label: 'پزشک',
              type: 'select',
              options: doctorOptions,
              placeholder: 'انتخاب پزشک',
              required: true,
            },
            { name: 'weekday', label: 'روز هفته', type: 'select', options: WEEKDAY_OPTIONS, required: true },
            { name: 'start_time', label: 'ساعت شروع', type: 'time', required: true },
            { name: 'end_time', label: 'ساعت پایان', type: 'time', required: true },
            { name: 'capacity', label: 'ظرفیت هر بازه', type: 'number' },
            { name: 'is_active', label: 'فعال', type: 'checkbox' },
            { name: 'note', label: 'یادداشت', type: 'text', span: 2 },
          ]}
          defaults={{ weekday: '6', capacity: 1, is_active: true, start_time: '09:00', end_time: '13:00' }}
          deleteMode="hard"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <ResourceManager
          title="بازه‌های مسدود"
          description="برای مرخصی پزشک، جلسه یا تعطیلی موقت، بازه زمانی مشخصی را مسدود کنید. نوبت جدید در این بازه‌ها تولید نمی‌شود."
          addLabel="مسدودسازی بازه"
          rows={blockedRows}
          searchKeys={['reason', 'doctor_name']}
          actions={{ create: createBlockedSlot, update: updateBlockedSlot, remove: deleteBlockedSlot }}
          columns={[
            { key: 'blocked_date', label: 'تاریخ', type: 'date' },
            { key: 'time_range', label: 'ساعت' },
            { key: 'doctor_name', label: 'پزشک' },
            { key: 'reason', label: 'دلیل' },
          ]}
          fields={[
            { name: 'blocked_date', label: 'تاریخ (شمسی)', type: 'jalali-date', required: true },
            { name: 'doctor_id', label: 'پزشک (اختیاری)', type: 'select', options: doctorOptions, placeholder: 'همه پزشکان' },
            { name: 'start_time', label: 'از ساعت', type: 'time', required: true },
            { name: 'end_time', label: 'تا ساعت', type: 'time', required: true },
            { name: 'reason', label: 'دلیل', type: 'text', span: 2 },
          ]}
          defaults={{ start_time: '09:00', end_time: '10:00' }}
          deleteMode="hard"
        />
      </div>
    </div>
  );
}
