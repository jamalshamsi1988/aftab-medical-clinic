'use client';

import { Printer } from 'lucide-react';

export default function PrintButton({ label = 'چاپ رسید' }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-primary !py-2 text-xs no-print">
      <Printer size={15} aria-hidden />
      {label}
    </button>
  );
}
