import ResourceManager from '@/components/admin/ResourceManager';
import { requireStaff } from '@/lib/auth';
import { listDoctorsAdmin, listDoctorServices, listServicesAdmin } from '@/lib/data';
import { createDoctor, updateDoctor, deleteDoctor } from '@/app/admin/actions';
import { isDemoMode } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function AdminDoctorsPage() {
  await requireStaff('doctors');
  const [doctors, services, links] = await Promise.all([
    listDoctorsAdmin(),
    listServicesAdmin(),
    listDoctorServices(),
  ]);

  const rows = doctors.map((doctor) => ({
    ...doctor,
    service_ids: links.filter((link) => link.doctor_id === doctor.id).map((link) => link.service_id),
  }));

  const serviceOptions = services.map((service) => ({ value: service.id, label: service.title }));

  return (
    <ResourceManager
      title="مدیریت پزشکان"
      description="افزودن، ویرایش، تعیین خدمات مرتبط و کنترل انتشار پروفایل پزشکان. داده‌های نمونه در سایت عمومی نمایش داده نمی‌شوند."
      addLabel="افزودن پزشک"
      rows={rows}
      uploadBucket="doctor-images"
      uploadsEnabled={!isDemoMode}
      notice="پزشکان دارای برچسب «داده نمونه» هرگز در نسخه عمومی منتشر نمی‌شوند؛ سیاست دسترسی پایگاه داده این محدودیت را اعمال می‌کند. برای انتشار، ابتدا اطلاعات واقعی را ثبت و سپس گزینه «داده نمونه» را بردارید."
      searchKeys={['full_name', 'specialty']}
      actions={{ create: createDoctor, update: updateDoctor, remove: deleteDoctor }}
      columns={[
        { key: 'photo_url', label: 'تصویر', type: 'image' },
        { key: 'full_name', label: 'نام پزشک' },
        { key: 'specialty', label: 'تخصص' },
        { key: 'is_published', label: 'انتشار', type: 'bool' },
        { key: 'is_sample', label: 'نمونه', type: 'sample' },
        { key: 'sort_order', label: 'ترتیب', type: 'number' },
      ]}
      fields={[
        { name: 'full_name', label: 'نام و نام خانوادگی', type: 'text', required: true },
        { name: 'specialty', label: 'تخصص', type: 'text', required: true },
        { name: 'title_prefix', label: 'پیشوند نام', type: 'text', help: 'مثال: دکتر' },
        { name: 'sort_order', label: 'ترتیب نمایش', type: 'number' },
        {
          name: 'photo_url',
          label: 'تصویر پروفایل',
          type: 'image',
          span: 2,
          bucket: 'doctor-images',
          help: 'برای تصاویر واقعی، فایل را بارگذاری کنید. تصاویر فعلی نمونه و غیرواقعی هستند.',
        },
        { name: 'bio', label: 'معرفی پزشک', type: 'textarea', span: 2, rows: 4 },
        { name: 'service_ids', label: 'خدمات مرتبط', type: 'multiselect', span: 2, options: serviceOptions },
        { name: 'is_published', label: 'انتشار در سایت', type: 'checkbox' },
        { name: 'is_sample', label: 'داده نمونه (غیرواقعی)', type: 'checkbox' },
      ]}
      defaults={{ title_prefix: 'دکتر', sort_order: 0, is_published: false, is_sample: true }}
      deleteMode="soft"
    />
  );
}
