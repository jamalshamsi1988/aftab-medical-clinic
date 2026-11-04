import ResourceManager from '@/components/admin/ResourceManager';
import SettingsForm from '@/components/admin/SettingsForm';
import { requireStaff } from '@/lib/auth';
import { getSettings, listFaqsAdmin } from '@/lib/data';
import { createFaq, updateFaq, deleteFaq, updateSiteContent } from '@/app/admin/actions';
import { SETTING_FIELDS, CONTENT_KEYS } from '@/lib/setting-fields';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  await requireStaff('content');
  const [settings, faqs] = await Promise.all([getSettings(), listFaqsAdmin()]);
  const contentFields = SETTING_FIELDS.filter((field) => CONTENT_KEYS.includes(field.key));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-extrabold text-brand-950">محتوا و پرسش‌های متداول</h1>
        <p className="mt-1 text-xs leading-6 text-slate-500">
          متن‌های صفحه اصلی و معرفی کلینیک را بدون کدنویسی تغییر دهید. تغییرات بلافاصله در سایت اعمال می‌شوند.
        </p>
      </div>

      <SettingsForm
        fields={contentFields}
        values={settings}
        action={updateSiteContent}
        uploadsEnabled={!isDemoMode}
        submitLabel="ذخیره محتوای سایت"
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <ResourceManager
          title="پرسش‌های متداول"
          description="پرسش‌های منتشرشده در صفحه اصلی و صفحه سؤالات نمایش داده می‌شوند."
          addLabel="افزودن پرسش"
          rows={faqs}
          searchKeys={['question', 'answer']}
          actions={{ create: createFaq, update: updateFaq, remove: deleteFaq }}
          columns={[
            { key: 'question', label: 'پرسش' },
            { key: 'is_published', label: 'انتشار', type: 'bool' },
            { key: 'sort_order', label: 'ترتیب', type: 'number' },
          ]}
          fields={[
            { name: 'question', label: 'پرسش', type: 'text', required: true, span: 2 },
            { name: 'answer', label: 'پاسخ', type: 'textarea', required: true, span: 2, rows: 4 },
            { name: 'sort_order', label: 'ترتیب نمایش', type: 'number' },
            { name: 'is_published', label: 'انتشار', type: 'checkbox' },
          ]}
          defaults={{ is_published: false, sort_order: 0 }}
          deleteMode="hard"
        />
      </div>
    </div>
  );
}
