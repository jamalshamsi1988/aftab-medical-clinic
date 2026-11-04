'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { contactSchema, fieldErrors } from '@/lib/validation';
import { toEnDigits } from '@/lib/digits';

export default function ContactForm() {
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setErrors({});
    const parsed = contactSchema.safeParse({ ...form, phone: toEnDigits(form.phone) });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      toast.error('لطفاً فیلدهای مشخص‌شده را اصلاح کنید.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        toast.error(data.message || 'ارسال پیام انجام نشد.');
        return;
      }
      setSent(true);
      setForm({ full_name: '', phone: '', email: '', subject: '', message: '' });
      toast.success('پیام شما ثبت شد.');
    } catch {
      toast.error('ارتباط با سرور برقرار نشد.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="card flex flex-col items-center p-8 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-tealish-50 text-tealish-600">
          <Send size={24} aria-hidden />
        </span>
        <h2 className="mt-4 text-base font-extrabold text-brand-950">پیام شما ثبت شد</h2>
        <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
          پیام در پنل مدیریت ثبت می‌شود و در اولین فرصت توسط همکاران بررسی خواهد شد. برای موارد فوری لطفاً تلفنی
          تماس بگیرید.
        </p>
        <button type="button" onClick={() => setSent(false)} className="btn-outline mt-5 !py-2 text-xs">
          ارسال پیام دیگر
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-5 sm:p-6" noValidate>
      <h2 className="text-base font-extrabold text-brand-950">ارسال پیام به کلینیک</h2>
      <p className="mt-1 text-xs text-slate-500">
        اطلاعات پزشکی حساس و شرح بیماری را در این فرم وارد نکنید.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="label">
            نام و نام خانوادگی <span className="text-rose-500">*</span>
          </label>
          <input
            id="full_name"
            className="input"
            value={form.full_name}
            onChange={(event) => setForm({ ...form, full_name: event.target.value })}
            aria-invalid={Boolean(errors.full_name)}
            autoComplete="name"
          />
          {errors.full_name && <p className="error-text">{errors.full_name}</p>}
        </div>
        <div>
          <label htmlFor="contact_phone" className="label">
            شماره موبایل <span className="text-rose-500">*</span>
          </label>
          <input
            id="contact_phone"
            className="input"
            dir="ltr"
            inputMode="tel"
            placeholder="09xxxxxxxxx"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            aria-invalid={Boolean(errors.phone)}
            autoComplete="tel"
          />
          {errors.phone && <p className="error-text">{errors.phone}</p>}
        </div>
        <div>
          <label htmlFor="contact_email" className="label">
            ایمیل <span className="text-slate-400">(اختیاری)</span>
          </label>
          <input
            id="contact_email"
            className="input"
            dir="ltr"
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
          />
          {errors.email && <p className="error-text">{errors.email}</p>}
        </div>
        <div>
          <label htmlFor="subject" className="label">
            موضوع
          </label>
          <input
            id="subject"
            className="input"
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value })}
            placeholder="مثال: سؤال درباره نوبت"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="message" className="label">
            متن پیام <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="message"
            rows={5}
            className="textarea"
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
            aria-invalid={Boolean(errors.message)}
            placeholder="پیام خود را بنویسید…"
            maxLength={1500}
          />
          {errors.message && <p className="error-text">{errors.message}</p>}
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary mt-5">
        {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />}
        {loading ? 'در حال ارسال…' : 'ارسال پیام'}
      </button>
    </form>
  );
}
