'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import { loginAction } from '@/app/admin/actions';

export default function LoginForm({ demoMode = false, demoEmail = '', demoPassword = '' }) {
  const [state, formAction, pending] = useActionState(async (previous, formData) => loginAction(formData), {
    ok: true,
    message: '',
  });

  return (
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
          required
        />
      </div>

      <div>
        <label htmlFor="password" className="label">
          گذرواژه
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          className="input text-start"
          placeholder="••••••••"
          required
        />
      </div>

      {state?.message && !state.ok && (
        <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[11px] leading-5 text-rose-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden />
          {state.message}
        </p>
      )}

      <div className="flex justify-end">
        <Link href="/admin/forgot-password" className="text-[11px] font-bold text-brand-700 hover:underline">
          گذرواژه را فراموش کرده‌اید؟
        </Link>
      </div>

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <LogIn size={16} aria-hidden />}
        {pending ? 'در حال ورود…' : 'ورود به پنل مدیریت'}
      </button>

      {demoMode && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-6 text-amber-800">
          <p className="font-bold">حالت پیش‌نمایش فعال است</p>
          <p className="mt-1">
            ایمیل: <span dir="ltr" className="font-mono">{demoEmail}</span>
            <br />
            گذرواژه: <span dir="ltr" className="font-mono">{demoPassword}</span>
          </p>
          <p className="mt-1 text-amber-700">
            این حساب موقت است و فقط تا زمانی که Supabase تنظیم نشده فعال می‌ماند.
          </p>
        </div>
      )}
    </form>
  );
}
