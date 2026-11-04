import ResourceManager from '@/components/admin/ResourceManager';
import { requireStaff } from '@/lib/auth';
import { listEquipmentAdmin } from '@/lib/data';
import { createEquipment, updateEquipment, deleteEquipment } from '@/app/admin/actions';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminEquipmentPage() {
  await requireStaff('equipment');
  const equipment = await listEquipmentAdmin();

  return (
    <ResourceManager
      title="مدیریت تجهیزات"
      description="معرفی تجهیزات پزشکی و تصویربرداری. مشخصات فنی را فقط پس از تأیید کارفرما وارد کنید؛ از ثبت مشخصات حدسی خودداری کنید."
      addLabel="افزودن تجهیز"
      rows={equipment}
      uploadBucket="equipment-images"
      uploadsEnabled={!isDemoMode}
      searchKeys={['name', 'category']}
      actions={{ create: createEquipment, update: updateEquipment, remove: deleteEquipment }}
      columns={[
        { key: 'image_url', label: 'تصویر', type: 'image' },
        { key: 'name', label: 'نام دستگاه' },
        { key: 'category', label: 'دسته' },
        { key: 'is_published', label: 'انتشار', type: 'bool' },
        { key: 'is_sample', label: 'نمونه', type: 'sample' },
        { key: 'sort_order', label: 'ترتیب', type: 'number' },
      ]}
      fields={[
        { name: 'name', label: 'نام دستگاه', type: 'text', required: true },
        { name: 'slug', label: 'اسلاگ (اختیاری)', type: 'text' },
        { name: 'category', label: 'دسته‌بندی', type: 'text', placeholder: 'تصویربرداری' },
        { name: 'sort_order', label: 'ترتیب نمایش', type: 'number' },
        { name: 'image_url', label: 'تصویر دستگاه', type: 'image', span: 2, bucket: 'equipment-images' },
        { name: 'description', label: 'توضیحات', type: 'textarea', span: 2, rows: 4 },
        { name: 'specs', label: 'مشخصات فنی (تأییدشده)', type: 'textarea', span: 2, rows: 3 },
        { name: 'uses', label: 'کاربردهای عمومی', type: 'textarea', span: 2, rows: 3 },
        { name: 'is_published', label: 'انتشار در سایت', type: 'checkbox' },
        { name: 'is_sample', label: 'محتوای نمونه', type: 'checkbox' },
      ]}
      defaults={{ category: 'تصویربرداری', is_published: false, is_sample: true, sort_order: 0 }}
      deleteMode="soft"
    />
  );
}
