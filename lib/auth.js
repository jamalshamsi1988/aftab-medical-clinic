import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DEMO_CREDENTIALS, isDemoMode } from './env';
import { can, permissionsForRole } from './permissions';
import { DEMO_COOKIE, verifyDemoSession } from './demo-session';
import { createSessionClient } from './supabase/server';

/**
 * نشست کارمند. در حالت پیش‌نمایش از کوکی امضاشده استفاده می‌شود و
 * در حالت Supabase، نقش از جدول user_roles با RLS خوانده می‌شود.
 */
export async function getStaffSession() {
  if (isDemoMode) {
    const store = await cookies();
    const payload = verifyDemoSession(store.get(DEMO_COOKIE)?.value);
    if (!payload) return null;
    return {
      user: { id: payload.userId, email: payload.email },
      email: payload.email,
      role: payload.role,
      permissions: permissionsForRole(payload.role, payload.permissions),
      actorName: payload.name || 'مدیر پیش‌نمایش',
      isDemo: true,
    };
  }

  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: roleRow, error } = await supabase
    .from('user_roles')
    .select('role, permissions, is_active')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) {
    console.error('[auth] user_roles:', error.message);
    return null;
  }
  if (!roleRow || roleRow.is_active === false) return null;

  const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle();

  return {
    user,
    email: user.email,
    role: roleRow.role,
    permissions: permissionsForRole(roleRow.role, roleRow.permissions),
    actorName: profile?.full_name || user.email || '',
    isDemo: false,
  };
}

/** احراز هویت + مجوز؛ در صورت نبود دسترسی کاربر را هدایت می‌کند */
export async function requireStaff(permission) {
  const session = await getStaffSession();
  if (!session) redirect('/admin/login');
  if (permission && !can(session.role, permission, session.permissions)) {
    redirect('/admin?denied=1');
  }
  return session;
}

export async function isAuthenticated() {
  return Boolean(await getStaffSession());
}

export { DEMO_CREDENTIALS };
