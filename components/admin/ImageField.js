'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import SmartImage from '@/components/site/SmartImage';

export default function ImageField({ value = '', onChange, bucket = 'clinic-public', uploadsEnabled = false }) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('bucket', bucket);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        toast.error(data.message || 'بارگذاری تصویر انجام نشد.');
        return;
      }
      onChange(data.url);
      toast.success('تصویر بارگذاری شد.');
    } catch {
      toast.error('ارتباط با سرور برقرار نشد.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        {value ? (
          <SmartImage src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus size={22} className="text-slate-300" aria-hidden />
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input
          className="input text-start"
          dir="ltr"
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          placeholder="/images/name.svg یا https://…"
        />
        {uploadsEnabled ? (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn-outline !py-1.5 text-xs"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" aria-hidden /> : <Upload size={14} aria-hidden />}
              {uploading ? 'در حال بارگذاری…' : 'بارگذاری تصویر جدید'}
            </button>
          </>
        ) : (
          <p className="hint">در حالت پیش‌نمایش، آپلود فایل غیرفعال است؛ آدرس تصویر را وارد کنید.</p>
        )}
      </div>
    </div>
  );
}
