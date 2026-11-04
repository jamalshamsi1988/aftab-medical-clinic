import ResourceManager from '@/components/admin/ResourceManager';
import { requireStaff } from '@/lib/auth';
import { listServicesAdmin } from '@/lib/data';
import { createService, updateService, deleteService } from '@/app/admin/actions';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  await requireStaff('services');
  const services = await listServicesAdmin();

  return (
    <ResourceManager
      title="مدیریت خدمات"
      description="خدمات فعال در سایت و فرم نوبت‌دهی نمایش داده می‌شوند. مدت خدمت و ظرفیت هر بازه، مبنای ساخت ساعت‌های نوبت است."
      addLabel="افزودن خدمت"
      rows={services}
      uploadBucket="service-images"
      uploadsEnabled={!isDemoMode}
      searchKeys={['title', 'slug']}
      actions={{ create: createService, update: updateService, remove: deleteService }}
      columns={[
        { key: 'image_url', label: 'تصویر', type: 'image' },
        { key: 'title', label: 'عنوان خدمت' },
        { key: 'duration_minutes', label: 'مدت (دقیقه)', type: 'number' },
        { key: 'price', label: 'قیمت', type: 'price' },
        { key: 'is_published', label: 'انتشار', type: 'bool' },
        { key: 'sort_order', label: 'ترتیب', type: 'number' },
      ]}
      fields={[
        { name: 'title', label: 'عنوان خدمت', type: 'text', required: true },
        { name: 'slug', label: 'اسلاگ (اختیاری)', type: 'text', help: 'در صورت خالی بودن، از عنوان ساخته می‌شود.' },
        { name: 'short_description', label: 'توضیح کوتاه', type: 'textarea', span: 2, rows: 2 },
        { name: 'description', label: 'توضیحات کامل', type: 'textarea', span: 2, rows: 5 },
        { name: 'image_url', label: 'تصویر خدمت', type: 'image', span: 2, bucket: 'service-images' },
        {
          name: 'icon',
          label: 'آیکون',
          type: 'select',
          options: [
            { value: 'stethoscope', label: 'استتوسکوپ' },
            { value: 'scan', label: 'اسکن' },
            { value: 'activity', label: 'فعالیت' },
            { value: 'bone', label: 'استخوان' },
            { value: 'heart-pulse', label: 'قلب' },
            { value: 'waves', label: 'موج' },
          ],
        },
        { name: 'duration_minutes', label: 'مدت هر نوبت (دقیقه)', type: 'number', required: true },
        { name: 'capacity_per_slot', label: 'ظرفیت هر بازه', type: 'number', help: 'تعداد نوبت هم‌زمان در هر بازه' },
        { name: 'price', label: 'قیمت (اختیاری)', type: 'number', help: 'صفر به معنی «تماس بگیرید» است.' },
        { name: 'requires_doctor', label: 'نیازمند انتخاب پزشک', type: 'checkbox' },
        { name: 'is_published', label: 'انتشار در سایت', type: 'checkbox' },
        { name: 'sort_order', label: 'ترتیب نمایش', type: 'number' },
      ]}
      defaults={{ duration_minutes: 20, capacity_per_slot: 1, price: 0, icon: 'stethoscope', is_published: false, sort_order: 0 }}
      deleteMode="soft"
      deleteHint="خدمات حذف‌شده از سایت و فرم نوبت‌دهی پنهان می‌شوند."
    />
  );
}
