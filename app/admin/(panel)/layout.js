import { requireStaff } from '@/lib/auth';
import { isDemoMode } from '@/lib/env';
import AdminShell from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'پنل مدیریت',
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPanelLayout({ children }) {
  const session = await requireStaff();

  return (
    <AdminShell
      isDemo={isDemoMode}
      session={{
        actorName: session.actorName,
        email: session.email,
        role: session.role,
        permissions: session.permissions,
      }}
    >
      {children}
    </AdminShell>
  );
}
