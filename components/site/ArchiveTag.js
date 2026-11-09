import { STOCK_IMAGE_NOTE } from "@/lib/stock-images";

/** نوار باریک «تصویر آرشیوی و صرفاً جهت نمایش» برای کارت‌های تصویری کوچک. */
export default function ArchiveTag({ className = "" }) {
  return (
    <span
      className={`pointer-events-none absolute inset-x-0 bottom-0 bg-brand-950/70 px-2 py-1 text-[9px] leading-4 text-white/85 ${className}`}
    >
      {STOCK_IMAGE_NOTE}
    </span>
  );
}
