import { Mail, Phone } from 'lucide-react';
import MessageActions from '@/components/admin/MessageActions';
import { requireStaff } from '@/lib/auth';
import { listContactMessages } from '@/lib/data';
import { updateMessageStatus } from '@/app/admin/actions';
import { formatJalaliDateTime } from '@/lib/jalali';
import { formatPhoneFa } from '@/lib/digits';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  await requireStaff('messages');
  const messages = await listContactMessages();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-extrabold text-brand-950">پیام‌های تماس</h1>
        <p className="mt-1 text-xs leading-6 text-slate-500">
          پیام‌های ارسال‌شده از فرم تماس سایت. اطلاعات تماس مراجعه‌کنندگان محرمانه است و فقط برای کارکنان مجاز نمایش
          داده می‌شود.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {messages.map((message) => (
          <article key={message.id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-brand-950">{message.full_name}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">{formatJalaliDateTime(message.created_at)}</p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  message.status === 'new'
                    ? 'bg-amber-50 text-amber-700'
                    : message.status === 'read'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                {message.status === 'new' ? 'جدید' : message.status === 'read' ? 'خوانده‌شده' : 'بایگانی'}
              </span>
            </div>

            {message.subject && (
              <p className="mt-2 text-[11px] font-semibold text-slate-600">موضوع: {message.subject}</p>
            )}
            <p className="mt-2 whitespace-pre-line text-[11px] leading-6 text-slate-600">{message.message}</p>

            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
              <a href={`tel:${message.phone}`} className="inline-flex items-center gap-1" dir="ltr">
                <Phone size={12} aria-hidden />
                {formatPhoneFa(message.phone)}
              </a>
              {message.email && (
                <a href={`mailto:${message.email}`} className="inline-flex items-center gap-1" dir="ltr">
                  <Mail size={12} aria-hidden />
                  {message.email}
                </a>
              )}
            </div>

            <div className="mt-3">
              <MessageActions id={message.id} status={message.status} action={updateMessageStatus} />
            </div>
          </article>
        ))}

        {messages.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center text-xs text-slate-400">
            پیامی ثبت نشده است.
          </div>
        )}
      </div>
    </div>
  );
}
