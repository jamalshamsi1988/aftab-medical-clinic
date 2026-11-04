import StaffManager from '@/components/admin/StaffManager';
import { requireStaff } from '@/lib/auth';
import { listProfiles, listStaff } from '@/lib/data';
import { createStaffAccount, updateStaffRole, deleteStaffRole } from '@/app/admin/actions';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const session = await requireStaff('users');
  const [roles, profiles] = await Promise.all([listStaff(), listProfiles()]);
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));

  const rows = roles.map((role) => ({
    ...role,
    full_name: profileById.get(role.user_id)?.full_name || '',
    email: profileById.get(role.user_id)?.email || '',
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-extrabold text-brand-950">کارکنان و نقش‌ها</h1>
        <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-500">
          مدیر کل به همه بخش‌ها دسترسی دارد. مسئول پذیرش نوبت‌ها، برنامه کاری و پیام‌ها را مدیریت می‌کند و مدیر محتوا
          پزشکان، خدمات، تجهیزات و محتوای سایت را. این محدودیت‌ها در پایگاه داده (RLS) نیز اعمال می‌شوند.
        </p>
      </div>

      <StaffManager
        rows={rows}
        demoMode={isDemoMode}
        currentUserId={session.user?.id || ''}
        actions={{ create: createStaffAccount, updateRole: updateStaffRole, remove: deleteStaffRole }}
      />
    </div>
  );
}
