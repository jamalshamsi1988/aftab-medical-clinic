import Link from 'next/link';
import { AlertCircle } from 'lucide-react';

import AuthShell from '@/components/admin/AuthShell';
import ResetPasswordForm from '@/components/admin/ResetPasswordForm';
import { isDemoMode } from '@/lib/env';
import { createSessionClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'تعیین گذرواژه جدید | پنل مدیریت کلینیک هموطن',
  robots: { index: false, follow: false },
};

/** آیا نشست بازیابی (لینک ایمیل) برقرار است؟ */
async function hasRecoverySession() {
  if (isDemoMode) return null;
  try {
    const supabase = await createSessionClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user || null;
  } catch {
    return null;
  }
}

export default async function ResetPasswordPage() {
  const user = await hasRecoverySession();

  if (!user) {
    return (
      <AuthShell title="لینک بازیابی معتبر نیست" description="این لینک منقضی شده یا قبلاً استفاده شده است.">
        <div className="space-y-4">
          <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-6 text-amber-800">
            <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden />
            برای تعیین گذرواژه جدید باید از لینک تازه‌ای که به ایمیل شما ارسال می‌شود استفاده کنید. لینک‌ها یک‌بارمصرف
            هستند و در همان مرورگری باز می‌شوند که درخواست از آن ارسال شده است.
          </p>
          <Link href="/admin/forgot-password" className="btn-primary w-full">
            درخواست لینک بازیابی تازه
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="تعیین گذرواژه جدید"
      description={`برای حساب ${user.email || ''} یک گذرواژه تازه انتخاب کنید. پس از ثبت، به پنل مدیریت منتقل می‌شوید.`}
      footer="با تغییر گذرواژه، لینک‌های بازیابی قبلی بی‌اعتبار می‌شوند."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
