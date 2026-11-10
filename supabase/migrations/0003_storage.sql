-- ===========================================================================
-- کلینیک هموطن — Storage (تصاویر عمومی سایت)
-- Migration: 0003_storage.sql
-- نکته: هیچ فایل حساس یا مدرک پزشکی در این باکت‌ها ذخیره نمی‌شود.
-- ===========================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('clinic-public', 'clinic-public', true, 5242880, array['image/png','image/jpeg','image/webp','image/svg+xml']),
  ('doctor-images', 'doctor-images', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('service-images', 'service-images', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('equipment-images', 'equipment-images', true, 5242880, array['image/png','image/jpeg','image/webp']),
  ('gallery-images', 'gallery-images', true, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;

-- خواندن عمومی تصاویر باکت‌های عمومی
drop policy if exists "public read images" on storage.objects;
create policy "public read images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('clinic-public','doctor-images','service-images','equipment-images','gallery-images'));

-- فقط کارکنان دارای مجوز می‌توانند تصویر بارگذاری یا حذف کنند
drop policy if exists "staff upload images" on storage.objects;
create policy "staff upload images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('clinic-public','doctor-images','service-images','equipment-images','gallery-images')
    and (
      public.has_permission('content')
      or public.has_permission('gallery')
      or public.has_permission('doctors')
      or public.has_permission('services')
      or public.has_permission('equipment')
    )
  );

drop policy if exists "staff update images" on storage.objects;
create policy "staff update images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('clinic-public','doctor-images','service-images','equipment-images','gallery-images')
    and public.has_permission('content')
  );

drop policy if exists "staff delete images" on storage.objects;
create policy "staff delete images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('clinic-public','doctor-images','service-images','equipment-images','gallery-images')
    and public.has_permission('content')
  );
