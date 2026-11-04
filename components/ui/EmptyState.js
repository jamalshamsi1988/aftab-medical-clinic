export default function EmptyState({ icon: Icon, title, description, action = null, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center ${className}`}
    >
      {Icon && (
        <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand-500 shadow-card">
          <Icon size={26} aria-hidden />
        </span>
      )}
      <h3 className="text-sm font-bold text-slate-700">{title}</h3>
      {description && <p className="mt-2 max-w-md text-xs leading-6 text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
