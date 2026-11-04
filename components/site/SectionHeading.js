export default function SectionHeading({ eyebrow, title, description, align = 'start', action = null }) {
  const alignment = align === 'center' ? 'text-center items-center' : 'text-start items-start';
  return (
    <div className={`flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between ${align === 'center' ? '' : ''}`}>
      <div className={`flex max-w-2xl flex-col ${alignment}`}>
        {eyebrow && (
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700">
            {eyebrow}
          </span>
        )}
        <h2 className="section-title">{title}</h2>
        {description && <p className="section-sub">{description}</p>}
      </div>
      {action}
    </div>
  );
}
