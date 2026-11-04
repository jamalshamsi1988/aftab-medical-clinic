import ResourceManager from '@/components/admin/ResourceManager';
import { requireStaff } from '@/lib/auth';
import { listGalleryAdmin } from '@/lib/data';
import { createGalleryItem, updateGalleryItem, deleteGalleryItem } from '@/app/admin/actions';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  await requireStaff('gallery');
  const gallery = await listGalleryAdmin();

  return (
    <ResourceManager
      title="مدیریت گالری"
      description="تصاویر فضای کلینیک. تصاویر فعلی، تصویرسازی و نمونه هستند؛ پس از دریافت تصاویر واقعی، آن‌ها را جایگزین کنید."
      addLabel="افزودن تصویر"
      rows={gallery}
      uploadBucket="gallery-images"
      uploadsEnabled={!isDemoMode}
      searchKeys={['title', 'category']}
      actions={{ create: createGalleryItem, update: updateGalleryItem, remove: deleteGalleryItem }}
      columns={[
        { key: 'image_url', label: 'تصویر', type: 'image' },
        { key: 'title', label: 'عنوان' },
        { key: 'category', label: 'دسته' },
        { key: 'is_published', label: 'انتشار', type: 'bool' },
        { key: 'is_sample', label: 'نمونه', type: 'sample' },
        { key: 'sort_order', label: 'ترتیب', type: 'number' },
      ]}
      fields={[
        { name: 'title', label: 'عنوان تصویر', type: 'text', required: true },
        { name: 'category', label: 'دسته‌بندی', type: 'text' },
        { name: 'image_url', label: 'تصویر', type: 'image', span: 2, bucket: 'gallery-images' },
        { name: 'sort_order', label: 'ترتیب نمایش', type: 'number' },
        { name: 'is_published', label: 'انتشار در سایت', type: 'checkbox' },
        { name: 'is_sample', label: 'تصویر نمونه', type: 'checkbox' },
      ]}
      defaults={{ category: 'فضای کلینیک', is_published: false, is_sample: true, sort_order: 0 }}
      deleteMode="soft"
      deleteHint="تصویر از گالری عمومی حذف می‌شود."
    />
  );
}
