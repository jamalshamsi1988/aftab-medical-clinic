'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { AlertCircle, KeyRound, Loader2 } from 'lucide-react';
import { updatePasswordAction } from '@/app/admin/actions';

export default function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePasswordAction, { ok: true, message: '' });

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor="password" className="label">
          گذرواژه جدید
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          className="input text-start"
          placeholder="••••••••"
          minLength={8}
          required
        />
        <p className="mt-1 text-[11px] text-slate-400">حداقل ۸ نویسه، شامل حرف و رقم.</p>
      </div>

      <div>
        <label htmlFor="confirm" className="label">
          تکرار گذرواژه جدید
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          className="input text-start"
          placeholder="••••••••"
          minLength={8}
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
        {pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <KeyRound size={16} aria-hidden />}
        {pending ? 'در حال ثبت…' : 'ثبت گذرواژه جدید'}
      </button>

      <Link href="/admin/forgot-password" className="block text-center text-[11px] text-slate-400 hover:text-brand-700">
        درخواست لینک بازیابی تازه
      </Link>
    </form>
  );
}
