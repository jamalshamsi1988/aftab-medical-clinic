import ResourceManager from '@/components/admin/ResourceManager';
import { requireStaff } from '@/lib/auth';
import { listReviewsAdmin } from '@/lib/data';
import { createReview, updateReview, deleteReview } from '@/app/admin/actions';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  await requireStaff('reviews');
  const reviews = await listReviewsAdmin();

  return (
    <ResourceManager
      title="مدیریت نظرات"
      description="نظرات فقط پس از تأیید شما در سایت منتشر می‌شوند. متن‌های نمونه را با نظرات واقعی تأییدشده جایگزین کنید."
      addLabel="افزودن نظر"
      rows={reviews}
      searchKeys={['patient_name', 'comment']}
      actions={{ create: createReview, update: updateReview, remove: deleteReview }}
      columns={[
        { key: 'patient_name', label: 'نام' },
        { key: 'rating', label: 'امتیاز', type: 'rating' },
        { key: 'comment', label: 'متن نظر' },
        { key: 'is_published', label: 'انتشار', type: 'bool' },
        { key: 'is_sample', label: 'نمونه', type: 'sample' },
      ]}
      fields={[
        { name: 'patient_name', label: 'نام نمایشی', type: 'text', required: true },
        {
          name: 'rating',
          label: 'امتیاز',
          type: 'select',
          options: [1, 2, 3, 4, 5].map((value) => ({ value: String(value), label: `${value} از ۵` })),
        },
        { name: 'comment', label: 'متن نظر', type: 'textarea', span: 2, rows: 4 },
        { name: 'is_published', label: 'انتشار در سایت', type: 'checkbox' },
        { name: 'is_sample', label: 'نظر نمونه', type: 'checkbox' },
      ]}
      defaults={{ rating: '5', is_published: false, is_sample: true }}
      deleteMode="hard"
    />
  );
}
