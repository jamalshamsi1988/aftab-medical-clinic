'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error('[app error]', error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-4 text-center" dir="rtl">
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <AlertCircle size={30} aria-hidden />
      </span>
      <h1 className="mt-5 text-lg font-extrabold text-brand-950">خطایی رخ داد</h1>
      <p className="mt-2 max-w-md text-xs leading-6 text-slate-500">
        در پردازش درخواست شما مشکلی پیش آمد. لطفاً دوباره تلاش کنید. اگر مشکل ادامه داشت، با پذیرش کلینیک تماس بگیرید.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => reset()} className="btn-primary !py-2 text-xs">
          <RefreshCw size={15} aria-hidden />
          تلاش دوباره
        </button>
        <Link href="/" className="btn-outline !py-2 text-xs">
          بازگشت به صفحه اصلی
        </Link>
      </div>
    </div>
  );
}
