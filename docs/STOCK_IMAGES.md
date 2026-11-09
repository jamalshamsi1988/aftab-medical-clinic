# تصاویر آرشیوی سایت (Stock Photos)

این تصاویر **عکس واقعی کلینیک آفتاب نیستند** و صرفاً برای نمایش ساختار، فضا و طراحی صفحات استفاده می‌شوند.
در همه صفحات، زیر یا روی هر تصویر متن **«تصویر آرشیوی و صرفاً جهت نمایش»** نمایش داده می‌شود و نام عکاس و لینک منبع نیز درج می‌گردد.

پس از دریافت تصاویر واقعی از کارفرما، باید فایل‌های واقعی از پنل مدیریت (یا با جایگزینی همین فایل‌ها) قرار بگیرند و متن آرشیوی حذف شود.

## مجوز

همه تصاویر از [Pexels](https://www.pexels.com) و تحت [مجوز رایگان Pexels](https://www.pexels.com/license/) استفاده شده‌اند.
این مجوز استفاده تجاری بدون اعتباردهی اجباری را permitted می‌کند، اما برای شفافیت نام عکاس و منبع در همین مستند و در فوتر تصویر ذکر شده است.

## فهرست تصاویر

| کاربرد در سایت                  | فایل بهینه‌شده                          | فایل اصلی (raw)                                          | عنوان تصویر                                    | عکاس             | لینک منبع                              |
| ------------------------------- | --------------------------------------- | -------------------------------------------------------- | ---------------------------------------------- | ---------------- | -------------------------------------- |
| بخش Hero صفحه اصلی              | `public/images/hero-mri.jpg`            | `public/images/raw/pexels-11288390-mri.jpg`              | MRI Machine in a Medical Examination Room      | Jo McNamara      | https://www.pexels.com/photo/11288390/ |
| بخش محیط کلینیک (درباره کلینیک) | `public/images/clinic-waiting-room.jpg` | `public/images/raw/pexels-8459996-waiting.jpg`           | Waiting Room in a Hospital                     | Los Muertos Crew | https://www.pexels.com/photo/8459996/  |
| بخش تجهیزات تصویربرداری         | `public/images/imaging-room.jpg`        | `public/images/raw/pexels-33216715-radiologyRoom.jpg`    | Modern X-Ray Room in Wismar Hospital Setting   | Andre            | https://www.pexels.com/photo/33216715/ |
| بخش فرآیند نوبت‌دهی             | `public/images/radiologist-review.jpg`  | `public/images/raw/pexels-7089302-radiologistReview.jpg` | Photo Of Medical Worker Looking In The Monitor | MART PRODUCTION  | https://www.pexels.com/photo/7089302/  |

اطلاعات بالا در کد نیز در `lib/stock-images.js` نگهداری می‌شود و کامپوننت `components/site/ArchiveFigure.js` آن را نمایش می‌دهد.

## اندازه‌ها

| فایل                      | ابعاد     | حجم تقریبی   |
| ------------------------- | --------- | ------------ |
| `hero-mri.jpg`            | 1600×1067 | ۱۳۴ کیلوبایت |
| `clinic-waiting-room.jpg` | 1400×934  | ۶۷ کیلوبایت  |
| `imaging-room.jpg`        | 1400×788  | ۱۱۴ کیلوبایت |
| `radiologist-review.jpg`  | 1400×934  | ۷۰ کیلوبایت  |

## بازتولید تصاویر

فایل‌های اصلی از دامنه `images.pexels.com` با پارامتر `w=1600` دریافت و سپس با `sharp` (کیفیت ۷۸، mozjpeg، progressive) بهینه شده‌اند:

```js
const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600`;
const buf = Buffer.from(await (await fetch(url)).arrayBuffer());
const out = await sharp(buf)
  .resize({ width: 1600, withoutEnlargement: true })
  .jpeg({ quality: 78, mozjpeg: true, progressive: true })
  .toBuffer();
```

نکته: پیش از انتشار نهایی، در صورت دریافت تصاویر واقعی کلینیک، تصاویر آرشیوی باید از صفحات حذف یا جایگزین شوند.
