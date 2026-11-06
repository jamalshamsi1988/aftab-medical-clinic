'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Loader2, MailCheck } from 'lucide-react';
import { requestPasswordResetAction } from '@/app/admin/actions';

export default function ForgotPasswordForm({ invalidLink = false }) {
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, {
    ok: true,
    message: '',
    email: '',
  });

  return (
    <div className="space-y-4">
      {invalidLink && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-800">
          <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden />
          لینک بازیابی معتبر نیست یا منقضی شده است. لطفاً لینک تازه درخواست کنید.
        </p>
      )}

      {state?.ok && state?.message ? (
        <div className="space-y-4">
          <p className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[11px] leading-6 text-emerald-800">
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" aria-hidden />
            {state.message}
          </p>
          <p className="text-[11px] leading-6 text-slate-500">
            لینک بازیابی تا یک ساعت اعتبار دارد و فقط یک‌بار قابل استفاده است. اگر ایمیلی دریافت نکردید، پوشه هرزنامه را
            ببینید و پس از چند دقیقه دوباره درخواست دهید.
          </p>
          <Link href="/admin/login" className="btn-outline w-full">
            بازگشت به صفحه ورود
          </Link>
        </div>
      ) : (
        <form action={formAction} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="label">
              ایمیل کارکنان
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              dir="ltr"
              className="input text-start"
              placeholder="name@clinic.com"
              defaultValue={state?.email || ''}
              required
            />
          </div>

          {state?.message && !state.ok && (
            <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[11px] leading-5 text-rose-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden />
              {state.message}
            </p>
          )}

          <button type="submit" disabled={pending} className="btn-primary w-full">
            {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <MailCheck size={16} aria-hidden />}
            {pending ? 'در حال ارسال…' : 'ارسال لینک بازیابی'}
          </button>

          <Link href="/admin/login" className="block text-center text-[11px] text-slate-400 hover:text-brand-700">
            بازگشت به صفحه ورود
          </Link>
        </form>
      )}
    </div>
  );
}
