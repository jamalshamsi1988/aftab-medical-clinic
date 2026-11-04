/**
 * قلاب حل ماژول برای اجرای تست‌ها با Node خالی.
 * پروژه از ایمپورت‌های بدون پسوند (مثل '../jalali') استفاده می‌کند که Next.js
 * آن‌ها را حل می‌کند؛ این قلاب همان رفتار را برای اسکریپت‌های تست فراهم می‌کند.
 */
export async function resolve(specifier, context, nextResolve) {
  if ((specifier.startsWith('./') || specifier.startsWith('../')) && !/\.[cm]?js$/.test(specifier)) {
    try {
      return await nextResolve(`${specifier}.js`, context);
    } catch {
      /* ادامه با وضوح پیش‌فرض */
    }
  }
  return nextResolve(specifier, context);
}
