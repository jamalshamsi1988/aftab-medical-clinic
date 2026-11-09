import SmartImage from "@/components/site/SmartImage";
import { STOCK_IMAGE_NOTE } from "@/lib/stock-images";

/**
 * نمایش یک تصویر آرشیوی همراه با متن «تصویر آرشیوی و صرفاً جهت نمایش»
 * و نام عکاس/لینک منبع Pexels.
 *
 * captionVariant:
 * - "below"  : متن زیر تصویر (پیش‌فرض)
 * - "overlay": متن روی خود تصویر، مناسب تصاویر تیره یا کارت‌های Hero
 */
export default function ArchiveFigure({
  photo,
  className = "",
  imageClassName = "",
  captionClassName = "text-slate-500",
  captionVariant = "below",
  showPhotographer = true,
  priority = false,
}) {
  if (!photo) return null;

  const isOverlay = captionVariant === "overlay";

  return (
    <figure className={className}>
      <SmartImage
        src={photo.src}
        alt={photo.alt}
        loading={priority ? "eager" : "lazy"}
        className={imageClassName}
      />

      <figcaption
        className={
          isOverlay
            ? `absolute bottom-4 left-4 inline-flex w-fit max-w-[calc(100%-2rem)] items-center gap-1.5 rounded-full bg-brand-950/75 px-2.5 py-1 text-[10px] leading-5 backdrop-blur ${captionClassName}`
            : `text-[10px] leading-5 ${captionClassName}`
        }
      >
        <span>{STOCK_IMAGE_NOTE}</span>
        {showPhotographer && (
          <span className="opacity-80">
            — عکس:{" "}
            <a
              href={photo.source}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:no-underline"
            >
              {photo.photographer}
            </a>{" "}
            / Pexels
          </span>
        )}
      </figcaption>
    </figure>
  );
}
