import AuthShell from '@/components/admin/AuthShell';
import ForgotPasswordForm from '@/components/admin/ForgotPasswordForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'فراموشی گذرواژه | پنل مدیریت کلینیک هموطن',
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage({ searchParams }) {
  const params = await searchParams;
  const invalidLink = params?.error === 'invalid-link';

  return (
    <AuthShell
      title="فراموشی گذرواژه"
      description="ایمیل حساب کارکنان را وارد کنید تا لینک تعیین گذرواژه جدید برایتان ارسال شود. به دلایل امنیتی، گذرواژه هرگز در ایمیل فرستاده نمی‌شود."
      footer="اگر به ایمیل حساب دسترسی ندارید، با مدیر سامانه تماس بگیرید."
    >
      <ForgotPasswordForm invalidLink={invalidLink} />
    </AuthShell>
  );
}
