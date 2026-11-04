'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, Plus, UserRoundPlus } from 'lucide-react';
import { toast } from 'sonner';
import { ROLE_LABELS, ROLES } from '@/lib/permissions';
import { formatJalaliDate } from '@/lib/jalali';

export default function StaffManager({ rows = [], demoMode = false, currentUserId = '', actions }) {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', full_name: '', password: '', role: 'receptionist' });
  const [pending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState(null);

  const submit = (event) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await actions.create(form);
      if (!result?.ok) {
        toast.error(result?.message || 'ایجاد حساب انجام نشد.');
        return;
      }
      toast.success(result.message);
      setForm({ email: '', full_name: '', password: '', role: 'receptionist' });
      router.refresh();
    });
  };

  const saveRole = (row, patch) => {
    startTransition(async () => {
      const result = await actions.updateRole({ id: row.id, role: patch.role ?? row.role, is_active: patch.is_active ?? row.is_active });
      if (!result?.ok) {
        toast.error(result?.message || 'به‌روزرسانی نقش انجام نشد.');
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  };

  const removeRole = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      const result = await actions.remove(deleteTarget.id);
      if (!result?.ok) {
        toast.error(result?.message || 'حذف دسترسی انجام نشد.');
        return;
      }
      toast.success(result.message);
      setDeleteTarget(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-brand-950">
          <UserRoundPlus size={17} aria-hidden />
          افزودن کارمند جدید
        </h2>
        <p className="mt-1 text-[11px] leading-6 text-slate-500">
          دسترسی نقش‌ها در پایگاه داده (RLS) اعمال می‌شود؛ پنهان‌شدن منوها تنها لایه نمایشی است.
        </p>

        {demoMode && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-6 text-amber-800">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden />
            در حالت پیش‌نمایش امکان ساخت حساب واقعی وجود ندارد. پس از اتصال Supabase این فرم فعال می‌شود.
          </div>
        )}

        <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">نام و نام خانوادگی</label>
            <input
              className="input"
              value={form.full_name}
              onChange={(event) => setForm({ ...form, full_name: event.target.value })}
              placeholder="مثال: مریم احمدی"
            />
          </div>
          <div>
            <label className="label">ایمیل</label>
            <input
              className="input text-start"
              dir="ltr"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="staff@clinic.com"
            />
          </div>
          <div>
            <label className="label">گذرواژه موقت</label>
            <input
              className="input text-start"
              dir="ltr"
              type="text"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="حداقل ۸ نویسه"
            />
          </div>
          <div>
            <label className="label">نقش</label>
            <select
              className="input"
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
            >
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" disabled={pending || demoMode} className="btn-primary !py-2 text-xs">
              {pending ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Plus size={14} aria-hidden />}
              ایجاد حساب کارمند
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-extrabold text-brand-950">کارکنان و نقش‌ها</h2>
          <p className="mt-1 text-[11px] text-slate-500">{rows.length ? `${rows.length} حساب ثبت‌شده` : 'حسابی ثبت نشده است.'}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] text-right text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">نام</th>
                <th className="px-4 py-3 font-medium">ایمیل</th>
                <th className="px-4 py-3 font-medium">نقش</th>
                <th className="px-4 py-3 font-medium">وضعیت</th>
                <th className="px-4 py-3 font-medium">تاریخ ایجاد</th>
                <th className="px-4 py-3 font-medium">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-medium text-slate-700">{row.full_name || '—'}</td>
                  <td className="px-4 py-3 text-slate-500" dir="ltr">
                    {row.email || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={row.role}
                      disabled={pending || demoMode}
                      onChange={(event) => saveRole(row, { role: event.target.value })}
                      className="input !py-1.5 !text-[11px]"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {ROLE_LABELS[role]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[11px]">
                      <input
                        type="checkbox"
                        checked={Boolean(row.is_active)}
                        disabled={pending || demoMode}
                        onChange={(event) => saveRole(row, { is_active: event.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-brand-700"
                      />
                      {row.is_active ? 'فعال' : 'غیرفعال'}
                    </label>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-400">
                    {row.created_at ? formatJalaliDate(row.created_at) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      disabled={demoMode || row.user_id === currentUserId}
                      onClick={() => setDeleteTarget(row)}
                      className="rounded-lg border border-rose-200 px-2 py-1 text-[10px] font-semibold text-rose-600 disabled:opacity-40"
                    >
                      حذف دسترسی
                    </button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    هنوز کارمندی ثبت نشده است.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6">
            <h2 className="text-sm font-extrabold text-rose-600">حذف دسترسی</h2>
            <p className="mt-2 text-xs leading-6 text-slate-600">
              دسترسی «{deleteTarget.full_name || deleteTarget.email}» به پنل مدیریت حذف می‌شود. حساب کاربری در
              Supabase Auth باقی می‌ماند.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="btn-ghost text-xs">
                انصراف
              </button>
              <button type="button" onClick={removeRole} className="btn-danger text-xs" disabled={pending}>
                {pending && <Loader2 size={13} className="animate-spin" aria-hidden />}
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
