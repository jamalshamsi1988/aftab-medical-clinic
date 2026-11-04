import Link from 'next/link';

export default function PageHero({ eyebrow, title, description, breadcrumb = [], children }) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-brand-950 text-white">
      <div className="pointer-events-none absolute -left-24 -top-28 h-80 w-80 rounded-full bg-tealish-500/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-16 top-4 h-60 w-60 rounded-full bg-sun-300/10 blur-3xl" aria-hidden />
      <div className="container-page relative py-12 sm:py-16">
        <nav aria-label="مسیر صفحه" className="mb-4 flex flex-wrap items-center gap-2 text-[11px] text-white/50">
          <Link href="/" className="transition hover:text-white">
            صفحه اصلی
          </Link>
          {breadcrumb.map((item) => (
            <span key={item.label} className="flex items-center gap-2">
              <span aria-hidden>/</span>
              {item.href ? (
                <Link href={item.href} className="transition hover:text-white">
                  {item.label}
                </Link>
              ) : (
                <span className="text-white/80">{item.label}</span>
              )}
            </span>
          ))}
        </nav>

        {eyebrow && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-tealish-200">
            {eyebrow}
          </span>
        )}
        <h1 className="mt-3 text-2xl font-extrabold leading-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70 sm:text-base">{description}</p>}
        {children}
      </div>
    </section>
  );
}
