'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import ImageField from './ImageField';
import JalaliDateInput from './JalaliDateInput';
import SmartImage from '@/components/site/SmartImage';
import { SampleBadge } from '@/components/ui/Badges';
import { formatJalaliDate } from '@/lib/jalali';
import { formatNumber, toFaDigits } from '@/lib/digits';

function cellValue(row, column) {
  const value = row[column.key];
  switch (column.type) {
    case 'image':
      return (
        <SmartImage
          src={value}
          alt=""
          className="h-10 w-10 rounded-lg border border-slate-100 object-cover"
        />
      );
    case 'bool':
      return value ? (
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
          منتشرشده
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
          پیش‌نویس
        </span>
      );
    case 'sample':
      return value ? <SampleBadge /> : <span className="text-[11px] text-slate-400">واقعی</span>;
    case 'date':
      return <span>{value ? formatJalaliDate(value) : '—'}</span>;
    case 'datetime':
      return <span>{value ? formatJalaliDate(value) : '—'}</span>;
    case 'price':
      return <span>{Number(value) > 0 ? formatNumber(value) : '—'}</span>;
    case 'rating':
      return <span className="text-sun-600">{'★'.repeat(Number(value) || 0)}</span>;
    case 'number':
      return <span>{toFaDigits(value ?? 0)}</span>;
    default:
      return <span className="whitespace-pre-line">{value === null || value === undefined || value === '' ? '—' : value}</span>;
  }
}

export default function ResourceManager({
  title,
  description = '',
  addLabel = 'افزودن',
  rows = [],
  columns = [],
  fields = [],
  actions = {},
  defaults = {},
  searchKeys = [],
  canManage = true,
  notice = null,
  uploadsEnabled = false,
  uploadBucket = 'clinic-public',
  deleteMode = 'soft',
  deleteHint = '',
  emptyText = 'موردی ثبت نشده است.',
}) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;
    const keys = searchKeys.length ? searchKeys : columns.map((column) => column.key);
    return rows.filter((row) =>
      keys.some((key) => String(row[key] ?? '').toLowerCase().includes(query)),
    );
  }, [rows, search, searchKeys, columns]);

  const openCreate = () => {
    const initial = {};
    for (const field of fields) {
      initial[field.name] =
        field.type === 'multiselect' ? [] : field.type === 'checkbox' ? Boolean(defaults[field.name]) : defaults[field.name] ?? '';
    }
    setValues(initial);
    setErrors({});
    setModal({ mode: 'create' });
  };

  const openEdit = (row) => {
    const initial = {};
    for (const field of fields) {
      const raw = row[field.name];
      if (field.type === 'multiselect') initial[field.name] = Array.isArray(raw) ? raw : [];
      else if (field.type === 'checkbox') initial[field.name] = Boolean(raw);
      else initial[field.name] = raw ?? '';
    }
    setValues(initial);
    setErrors({});
    setModal({ mode: 'edit', row });
  };

  const closeModal = () => {
    if (pending) return;
    setModal(null);
    setErrors({});
  };

  const submit = (event) => {
    event.preventDefault();
    setErrors({});
    startTransition(async () => {
      try {
        const result =
          modal.mode === 'create' ? await actions.create(values) : await actions.update(modal.row.id, values);
        if (!result?.ok) {
          setErrors(result?.errors || {});
          toast.error(result?.message || 'ذخیره انجام نشد.');
          return;
        }
        toast.success(result.message || 'ذخیره شد.');
        setModal(null);
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error('ذخیره انجام نشد. اتصال یا مجوز خود را بررسی کنید.');
      }
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    startTransition(async () => {
      try {
        const result = await actions.remove(deleteTarget.id);
        if (!result?.ok) {
          toast.error(result?.message || 'حذف انجام نشد.');
          return;
        }
        toast.success(result.message || 'حذف شد.');
        setDeleteTarget(null);
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error('حذف انجام نشد.');
      }
    });
  };

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-lg font-extrabold text-brand-950">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-xs leading-6 text-slate-500">{description}</p>}
        </div>
        {canManage && (
          <button type="button" onClick={openCreate} className="btn-primary !py-2 text-xs">
            <Plus size={15} aria-hidden />
            {addLabel}
          </button>
        )}
      </div>

      {notice && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[11px] leading-6 text-amber-800">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
          <div>{notice}</div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="relative flex-1 sm:max-w-xs">
          <span className="sr-only">جستجو</span>
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="جستجو…"
            className="input !py-2 pr-9 text-xs"
          />
        </label>
        <span className="text-[11px] text-slate-400">{toFaDigits(filtered.length)} مورد</span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-right text-xs">
            <thead className="bg-slate-50 text-[11px] text-slate-500">
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className="whitespace-nowrap px-4 py-3 font-medium">
                    {column.label}
                  </th>
                ))}
                {canManage && <th className="px-4 py-3 font-medium">عملیات</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((row) => (
                <tr key={row.id} className="transition hover:bg-slate-50/70">
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 align-middle text-slate-600">
                      {cellValue(row, column)}
                    </td>
                  ))}
                  {canManage && (
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-brand-300 hover:text-brand-700"
                          aria-label="ویرایش"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-500 transition hover:border-rose-300 hover:bg-rose-50"
                          aria-label="حذف"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={columns.length + (canManage ? 1 : 0)} className="px-4 py-12 text-center text-slate-400">
                    {emptyText}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center">
          <div className="w-full max-w-2xl rounded-3xl bg-white shadow-lift">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-extrabold text-brand-950">
                {modal.mode === 'create' ? addLabel : `ویرایش ${title}`}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="بستن"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={submit} className="max-h-[75vh] overflow-y-auto px-5 py-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((field) => (
                  <div key={field.name} className={field.span === 2 ? 'sm:col-span-2' : ''}>
                    {field.type === 'checkbox' ? (
                      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={Boolean(values[field.name])}
                          onChange={(event) => setValues({ ...values, [field.name]: event.target.checked })}
                          className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-200"
                        />
                        <span className="text-xs font-medium text-slate-700">{field.label}</span>
                      </label>
                    ) : (
                      <>
                        <label htmlFor={`field-${field.name}`} className="label">
                          {field.label}
                          {field.required && <span className="text-rose-500"> *</span>}
                        </label>
                        {field.type === 'textarea' && (
                          <textarea
                            id={`field-${field.name}`}
                            rows={field.rows || 3}
                            className="textarea"
                            value={values[field.name] || ''}
                            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                          />
                        )}
                        {field.type === 'select' && (
                          <select
                            id={`field-${field.name}`}
                            className="input"
                            value={values[field.name] ?? ''}
                            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                          >
                            {field.placeholder && <option value="">{field.placeholder}</option>}
                            {(field.options || []).map((option) => (
                              <option key={String(option.value)} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        )}
                        {field.type === 'multiselect' && (
                          <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                            {(field.options || []).length === 0 && (
                              <p className="p-2 text-[11px] text-slate-400">گزینه‌ای موجود نیست.</p>
                            )}
                            {(field.options || []).map((option) => {
                              const list = Array.isArray(values[field.name]) ? values[field.name] : [];
                              const checked = list.includes(option.value);
                              return (
                                <label
                                  key={option.value}
                                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-slate-50"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(event) => {
                                      const next = event.target.checked
                                        ? [...list, option.value]
                                        : list.filter((item) => item !== option.value);
                                      setValues({ ...values, [field.name]: next });
                                    }}
                                    className="h-4 w-4 rounded border-slate-300 text-brand-700"
                                  />
                                  {option.label}
                                </label>
                              );
                            })}
                          </div>
                        )}
                        {field.type === 'image' && (
                          <ImageField
                            value={values[field.name] || ''}
                            onChange={(next) => setValues({ ...values, [field.name]: next })}
                            bucket={field.bucket || uploadBucket}
                            uploadsEnabled={uploadsEnabled}
                          />
                        )}
                        {field.type === 'jalali-date' && (
                          <JalaliDateInput
                            value={values[field.name] || ''}
                            onChange={(next) => setValues({ ...values, [field.name]: next })}
                          />
                        )}
                        {field.type === 'number' && (
                          <input
                            id={`field-${field.name}`}
                            type="number"
                            dir="ltr"
                            className="input text-start"
                            value={values[field.name] ?? ''}
                            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                          />
                        )}
                        {field.type === 'time' && (
                          <input
                            id={`field-${field.name}`}
                            type="time"
                            dir="ltr"
                            className="input text-start"
                            value={values[field.name] || ''}
                            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                          />
                        )}
                        {(!field.type || field.type === 'text') && (
                          <input
                            id={`field-${field.name}`}
                            className="input"
                            value={values[field.name] || ''}
                            onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                          />
                        )}
                        {field.help && <p className="hint">{field.help}</p>}
                      </>
                    )}
                    {errors[field.name] && <p className="error-text">{errors[field.name]}</p>}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button type="button" onClick={closeModal} className="btn-ghost text-xs" disabled={pending}>
                  انصراف
                </button>
                <button type="submit" className="btn-primary !py-2 text-xs" disabled={pending}>
                  {pending && <Loader2 size={14} className="animate-spin" aria-hidden />}
                  ذخیره تغییرات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-lift">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle size={18} aria-hidden />
              <h2 className="text-sm font-extrabold">تأیید حذف</h2>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-600">
              {deleteMode === 'soft'
                ? 'این مورد از سایت حذف (غیرفعال) می‌شود و سابقه آن در پایگاه داده باقی می‌ماند.'
                : 'این مورد برای همیشه حذف می‌شود.'}
              {deleteHint && <span className="mt-1 block text-slate-500">{deleteHint}</span>}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="btn-ghost text-xs" disabled={pending}>
                انصراف
              </button>
              <button type="button" onClick={confirmDelete} className="btn-danger text-xs" disabled={pending}>
                {pending && <Loader2 size={14} className="animate-spin" aria-hidden />}
                حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
