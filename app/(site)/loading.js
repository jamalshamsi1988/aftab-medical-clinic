export default function SiteLoading() {
  return (
    <div className="section container-page" aria-busy="true" aria-live="polite">
      <div className="skeleton h-56 w-full" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="skeleton h-48" />
        <div className="skeleton h-48" />
        <div className="skeleton h-48" />
      </div>
      <p className="mt-6 text-center text-xs text-slate-400">در حال بارگذاری…</p>
    </div>
  );
}
