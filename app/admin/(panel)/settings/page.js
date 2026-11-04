import SettingsForm from '@/components/admin/SettingsForm';
import { requireStaff } from '@/lib/auth';
import { getSettings } from '@/lib/data';
import { updateClinicSettings } from '@/app/admin/actions';
import { SETTING_FIELDS, CLINIC_SETTING_KEYS } from '@/lib/setting-fields';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  await requireStaff('settings');
  const settings = await getSettings();
  const fields = SETTING_FIELDS.filter((field) => CLINIC_SETTING_KEYS.includes(field.key));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-extrabold text-brand-950">تنظیمات کلینیک</h1>
        <p className="mt-1 text-xs leading-6 text-slate-500">
          اطلاعات تماس، نشانی، ساعات کاری و قواعد نوبت‌دهی. مقادیر فعلی ممکن است نمونه باشند و باید با اطلاعات واقعی
          جایگزین شوند.
        </p>
        <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-6 text-amber-800">
          شماره تلفن، نشانی و لینک نقشه فعلی نمونه هستند. تا زمان ثبت اطلاعات واقعی، این مقادیر به‌عنوان اطلاعات رسمی
          کلینیک تلقی نمی‌شوند.
        </p>
      </div>

      <SettingsForm fields={fields} values={settings} action={updateClinicSettings} uploadsEnabled={!isDemoMode} />
    </div>
  );
}
