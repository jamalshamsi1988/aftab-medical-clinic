'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCheck, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function MessageActions({ id, status, action }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const update = (nextStatus) => {
    startTransition(async () => {
      const result = await action({ id, status: nextStatus });
      if (!result?.ok) {
        toast.error(result?.message || 'به‌روزرسانی انجام نشد.');
        return;
      }
      toast.success(result.message);
      router.refresh();
    });
  };

  if (status !== 'new') {
    return <span className="text-[10px] text-slate-400">بررسی‌شده</span>;
  }

  return (
    <button
      type="button"
      onClick={() => update('read')}
      disabled={pending}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-600 transition hover:border-tealish-300 hover:text-tealish-700"
    >
      {pending ? <Loader2 size={12} className="animate-spin" aria-hidden /> : <CheckCheck size={12} aria-hidden />}
      علامت‌گذاری به‌عنوان خوانده‌شده
    </button>
  );
}
