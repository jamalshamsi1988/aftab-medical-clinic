'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import ImageField from './ImageField';
import { SETTING_GROUPS_LABELS } from '@/lib/setting-fields';

export default function SettingsForm({ fields, values = {}, action, uploadsEnabled = false, submitLabel = 'ذخیره تغییرات' }) {
  const router = useRouter();
  const [form, setForm] = useState(() => {
    const initial = {};
    for (const field of fields) initial[field.key] = values[field.key] ?? '';
    return initial;
  });
  const [pending, startTransition] = useTransition();

  const groups = useMemo(() => {
    const map = new Map();
    for (const field of fields) {
      if (!map.has(field.group)) map.set(field.group, []);
      map.get(field.group).push(field);
    }
    return Array.from(map.entries());
  }, [fields]);

  const submit = (event) => {
    event.preventDefault();
    startTransition(async () => {
      try {
        const result = await action(form);
        if (!result?.ok) {
          toast.error(result?.message || 'ذخیره انجام نشد.');
          return;
        }
        toast.success(result.message || 'ذخیره شد.');
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error('ذخیره تنظیمات انجام نشد.');
      }
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="space-y-6">
        {groups.map(([group, groupFields]) => (
          <section key={group} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold text-brand-950">{SETTING_GROUPS_LABELS[group] || group}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {groupFields.map((field) => (
                <div key={field.key} className={field.span === 2 || field.type === 'textarea' || field.type === 'image' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={`setting-${field.key}`} className="label">
                    {field.label}
                  </label>
                  {field.type === 'textarea' && (
                    <textarea
                      id={`setting-${field.key}`}
                      rows={field.rows || 3}
                      className="textarea"
                      value={form[field.key] || ''}
                      onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                    />
                  )}
                  {field.type === 'image' && (
                    <ImageField
                      value={form[field.key] || ''}
                      onChange={(next) => setForm({ ...form, [field.key]: next })}
                      bucket={field.bucket || 'clinic-public'}
                      uploadsEnabled={uploadsEnabled}
                    />
                  )}
                  {field.type === 'select' && (
                    <select
                      id={`setting-${field.key}`}
                      className="input"
                      value={form[field.key] || ''}
                      onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                    >
                      {(field.options || []).map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  )}
                  {field.type === 'number' && (
                    <input
                      id={`setting-${field.key}`}
                      type="number"
                      dir="ltr"
                      className="input text-start"
                      value={form[field.key] || ''}
                      onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                    />
                  )}
                  {(!field.type || field.type === 'text') && (
                    <input
                      id={`setting-${field.key}`}
                      className="input"
                      value={form[field.key] || ''}
                      onChange={(event) => setForm({ ...form, [field.key]: event.target.value })}
                    />
                  )}
                  {field.key === 'hero_image' && (
                    <p className="hint">این تصویر در بخش Hero صفحه اصلی استفاده می‌شود. برای تصاویر واقعی، فایل را بارگذاری کنید.</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="sticky bottom-0 mt-4 flex justify-end rounded-2xl border border-slate-200 bg-white/95 p-3 backdrop-blur">
        <button type="submit" disabled={pending} className="btn-primary !py-2 text-xs">
          {pending ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <Save size={15} aria-hidden />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
