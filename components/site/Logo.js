import Link from 'next/link';

export default function Logo({ href = '/', variant = 'dark', compact = false, className = '' }) {
  const content = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/images/logo.svg"
        alt=""
        width={44}
        height={44}
        className="h-11 w-11 shrink-0 rounded-2xl shadow-soft"
      />
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className={`text-base font-extrabold ${variant === 'light' ? 'text-white' : 'text-brand-950'}`}>
            کلینیک آفتاب
          </span>
          <span
            className={`text-[9px] tracking-[0.22em] ${
              variant === 'light' ? 'text-white/55' : 'text-slate-400'
            }`}
          >
            AFTAB MEDICAL CLINIC
          </span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="کلینیک آفتاب — صفحه اصلی" className="inline-flex items-center">
      {content}
    </Link>
  );
}
