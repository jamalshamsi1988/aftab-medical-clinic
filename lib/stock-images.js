/**
 * تصاویر آرشیوی (Stock) سایت.
 *
 * این تصاویر عکس واقعی کلینیک نیستند و صرفاً برای نمایش ساختار و فضای سایت
 * استفاده می‌شوند. هر جا این تصاویر نمایش داده می‌شوند باید متن
 * STOCK_IMAGE_NOTE زیر تصویر بیاید.
 *
 * منبع: Pexels — مجوز رایگان Pexels (https://www.pexels.com/license/)
 * نام عکاس و لینک صفحه اصلی تصویر برای رعایت شرایط استفاده و مستندسازی نگهداری می‌شود.
 */
export const STOCK_IMAGE_NOTE = "تصویر آرشیوی و صرفاً جهت نمایش";

export const STOCK_IMAGES = {
  hero: {
    key: "hero",
    src: "/images/hero-mri.jpg",
    alt: "تصویر آرشیوی از دستگاه ام‌آر‌آی در اتاق معاینه پزشکی",
    photographer: "Jo McNamara",
    source: "https://www.pexels.com/photo/11288390/",
    sourceTitle: "MRI Machine in a Medical Examination Room",
  },
  waitingRoom: {
    key: "waitingRoom",
    src: "/images/clinic-waiting-room.jpg",
    alt: "تصویر آرشیوی از فضای انتظار یک مرکز درمانی",
    photographer: "Los Muertos Crew",
    source: "https://www.pexels.com/photo/8459996/",
    sourceTitle: "Waiting Room in a Hospital",
  },
  imagingRoom: {
    key: "imagingRoom",
    src: "/images/imaging-room.jpg",
    alt: "تصویر آرشیوی از اتاق تصویربرداری با تجهیزات رادیولوژی",
    photographer: "Andre",
    source: "https://www.pexels.com/photo/33216715/",
    sourceTitle: "Modern X-Ray Room in Wismar Hospital Setting",
  },
  radiologist: {
    key: "radiologist",
    src: "/images/radiologist-review.jpg",
    alt: "تصویر آرشیوی از بررسی تصاویر پزشکی توسط متخصص روی مانیتور",
    photographer: "MART PRODUCTION",
    source: "https://www.pexels.com/photo/7089302/",
    sourceTitle: "Photo Of Medical Worker Looking In The Monitor",
  },
};

export const STOCK_IMAGE_LIST = Object.values(STOCK_IMAGES);

/** اگر مسیر داده‌شده یکی از تصاویر آرشیوی باشد، اطلاعات همان تصویر را برمی‌گرداند. */
export function stockPhotoFor(src) {
  if (!src) return null;
  return STOCK_IMAGE_LIST.find((photo) => photo.src === src) || null;
}
