import { SITE_URL } from '@/lib/env';
import { listDoctors, listEquipment, listServices } from '@/lib/data';

export const revalidate = 3600;

export default async function sitemap() {
  const [services, doctors, equipment] = await Promise.all([listServices(), listDoctors(), listEquipment()]);
  const now = new Date();

  const staticRoutes = ['', '/about', '/services', '/doctors', '/equipment', '/appointment', '/appointment/track', '/contact', '/faq', '/privacy', '/terms'];

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: now,
      changeFrequency: route === '' ? 'weekly' : 'monthly',
      priority: route === '' ? 1 : route === '/appointment' ? 0.9 : 0.7,
    })),
    ...services.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: service.updated_at ? new Date(service.updated_at) : now,
      changeFrequency: 'monthly',
      priority: 0.8,
    })),
    ...doctors.map((doctor) => ({
      url: `${SITE_URL}/doctors/${doctor.slug}`,
      lastModified: doctor.updated_at ? new Date(doctor.updated_at) : now,
      changeFrequency: 'monthly',
      priority: 0.6,
    })),
    ...equipment.map((item) => ({
      url: `${SITE_URL}/equipment/${item.slug}`,
      lastModified: item.updated_at ? new Date(item.updated_at) : now,
      changeFrequency: 'monthly',
      priority: 0.6,
    })),
  ];
}
