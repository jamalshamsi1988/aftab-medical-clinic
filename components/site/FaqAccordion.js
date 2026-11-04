import { Plus } from 'lucide-react';

export default function FaqAccordion({ items }) {
  if (!items?.length) return null;
  return (
    <div className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-card">
      {items.map((item) => (
        <details key={item.id} className="group px-5 py-4 sm:px-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-brand-950 marker:hidden">
            <span>{item.question}</span>
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition group-open:rotate-45 group-open:border-tealish-300 group-open:text-tealish-600">
              <Plus size={15} aria-hidden />
            </span>
          </summary>
          <p className="mt-3 text-xs leading-7 text-slate-600 whitespace-pre-line">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
