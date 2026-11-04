import ResourceManager from '@/components/admin/ResourceManager';
import { requireStaff } from '@/lib/auth';
import { listHolidaysAdmin } from '@/lib/data';
import { createHoliday, updateHoliday, deleteHoliday } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminHolidaysPage() {
  await requireStaff('holidays');
  const holidays = await listHolidaysAdmin();

  return (
    <ResourceManager
      title="تعطیلات و تعطیلی‌های اضطراری"
      description="روزهایی که کلینیک تعطیل است، در تولید ساعت‌های نوبت‌دهی اعمال می‌شود و مراجعه‌کننده نمی‌تواند آن روز نوبت بگیرد."
      addLabel="افزودن تعطیلی"
      rows={holidays}
      searchKeys={['title', 'holiday_date']}
      actions={{ create: createHoliday, update: updateHoliday, remove: deleteHoliday }}
      columns={[
        { key: 'holiday_date', label: 'تاریخ', type: 'date' },
        { key: 'title', label: 'عنوان' },
        { key: 'is_closed', label: 'تعطیل کامل', type: 'bool' },
        { key: 'note', label: 'یادداشت' },
      ]}
      fields={[
        { name: 'holiday_date', label: 'تاریخ (شمسی)', type: 'jalali-date', required: true },
        { name: 'title', label: 'عنوان تعطیلی', type: 'text', required: true },
        { name: 'is_closed', label: 'کلینیک تعطیل است', type: 'checkbox' },
        { name: 'is_full_day', label: 'تعطیلی تمام روز', type: 'checkbox' },
        { name: 'start_time', label: 'از ساعت (اختیاری)', type: 'time' },
        { name: 'end_time', label: 'تا ساعت (اختیاری)', type: 'time' },
        { name: 'note', label: 'یادداشت', type: 'textarea', span: 2, rows: 2 },
      ]}
      defaults={{ is_closed: true, is_full_day: true }}
      deleteMode="hard"
      deleteHint="با حذف تعطیلی، ظرفیت آن روز دوباره در دسترس قرار می‌گیرد."
    />
  );
}
