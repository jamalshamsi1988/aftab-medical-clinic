-- ===========================================================================
-- کلینیک آفتاب — اسکیمای پایگاه داده (Supabase / PostgreSQL)
-- Migration: 0001_schema.sql
-- توضیح: همه تاریخ‌ها به صورت timestamptz (میلادی) ذخیره می‌شوند؛
--        تبدیل شمسی فقط در لایه نمایش/ورودی انجام می‌شود.
-- ===========================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- تابع به‌روزرسانی خودکار updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles — پروفایل کارکنان (متصل به auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- user_roles — نقش کارکنان (مدیر کل، پذیرش، مدیر محتوا)
-- ---------------------------------------------------------------------------
create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  role text not null check (role in ('super_admin', 'receptionist', 'content_manager')),
  permissions text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- doctors
-- ---------------------------------------------------------------------------
create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_prefix text not null default 'دکتر',
  full_name text not null,
  specialty text not null,
  bio text not null default '',
  photo_url text not null default '',
  is_sample boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- services
-- ---------------------------------------------------------------------------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null default '',
  description text not null default '',
  image_url text not null default '',
  icon text not null default 'stethoscope',
  duration_minutes integer not null default 20 check (duration_minutes between 5 and 240),
  capacity_per_slot integer not null default 1 check (capacity_per_slot between 1 and 20),
  price bigint not null default 0,
  requires_doctor boolean not null default false,
  is_sample boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- doctor_services — ارتباط چندبه‌چند پزشک و خدمت
-- ---------------------------------------------------------------------------
create table if not exists public.doctor_services (
  doctor_id uuid not null references public.doctors (id) on delete cascade,
  service_id uuid not null references public.services (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (doctor_id, service_id)
);

-- ---------------------------------------------------------------------------
-- doctor_schedules — ساعات حضور پزشک (۰=یکشنبه ... ۶=شنبه)
-- ---------------------------------------------------------------------------
create table if not exists public.doctor_schedules (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  capacity integer not null default 1 check (capacity between 1 and 20),
  is_active boolean not null default true,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint doctor_schedule_time_order check (end_time > start_time)
);

create index if not exists doctor_schedules_doctor_idx on public.doctor_schedules (doctor_id, weekday);

-- ---------------------------------------------------------------------------
-- clinic_working_hours — ساعات کاری کلینیک
-- ---------------------------------------------------------------------------
create table if not exists public.clinic_working_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null unique check (weekday between 0 and 6),
  is_closed boolean not null default false,
  start_time time not null default '08:00',
  end_time time not null default '20:00',
  capacity integer not null default 1 check (capacity between 1 and 20),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clinic_hours_order check (end_time > start_time)
);

-- ---------------------------------------------------------------------------
-- clinic_holidays — تعطیلات رسمی و تعطیلی‌های اضطراری
-- ---------------------------------------------------------------------------
create table if not exists public.clinic_holidays (
  id uuid primary key default gen_random_uuid(),
  holiday_date date not null,
  title text not null,
  is_closed boolean not null default true,
  is_full_day boolean not null default true,
  start_time time,
  end_time time,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clinic_holidays_date_idx on public.clinic_holidays (holiday_date);

-- ---------------------------------------------------------------------------
-- clinic_blocked_slots — مسدودسازی بازه‌های زمانی (اختیاری برای هر پزشک)
-- ---------------------------------------------------------------------------
create table if not exists public.clinic_blocked_slots (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null,
  start_time time not null,
  end_time time not null,
  doctor_id uuid references public.doctors (id) on delete cascade,
  reason text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blocked_slot_order check (end_time > start_time)
);

create index if not exists clinic_blocked_slots_date_idx on public.clinic_blocked_slots (blocked_date);

-- ---------------------------------------------------------------------------
-- appointments — نوبت‌ها
-- ---------------------------------------------------------------------------
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null unique,
  service_id uuid not null references public.services (id) on delete restrict,
  doctor_id uuid references public.doctors (id) on delete restrict,
  slot_start timestamptz not null,
  slot_end timestamptz not null,
  patient_name text not null,
  phone text not null,
  national_id text not null default '',
  notes text not null default '',
  staff_note text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  source text not null default 'website' check (source in ('website', 'phone', 'in_person')),
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_slot_order check (slot_end > slot_start)
);

create index if not exists appointments_slot_idx on public.appointments (slot_start);
create index if not exists appointments_status_idx on public.appointments (status);
create index if not exists appointments_phone_idx on public.appointments (phone);
create index if not exists appointments_service_slot_idx on public.appointments (service_id, slot_start);
create index if not exists appointments_doctor_slot_idx on public.appointments (doctor_id, slot_start);

-- جلوگیری از ثبت درخواست تکراری یک مراجعه‌کننده برای یک زمان
create unique index if not exists appointments_no_duplicate_request
  on public.appointments (phone, service_id, slot_start)
  where status in ('pending', 'confirmed');

-- ---------------------------------------------------------------------------
-- appointment_status_history — تاریخچه تغییر وضعیت نوبت
-- ---------------------------------------------------------------------------
create table if not exists public.appointment_status_history (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid references auth.users (id) on delete set null,
  actor_name text not null default '',
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists appointment_history_appointment_idx
  on public.appointment_status_history (appointment_id, created_at);

-- ---------------------------------------------------------------------------
-- clinic_equipment — تجهیزات پزشکی
-- ---------------------------------------------------------------------------
create table if not exists public.clinic_equipment (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null default '',
  description text not null default '',
  specs text not null default '',
  uses text not null default '',
  image_url text not null default '',
  is_sample boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- clinic_settings — تنظیمات و محتوای قابل ویرایش
-- ---------------------------------------------------------------------------
create table if not exists public.clinic_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value text not null default '',
  "group" text not null default 'general',
  label text not null default '',
  type text not null default 'text',
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- faqs
-- ---------------------------------------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- reviews — نظرات تأییدشده مراجعه‌کنندگان
-- ---------------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  comment text not null,
  is_sample boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- gallery
-- ---------------------------------------------------------------------------
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  image_url text not null,
  category text not null default 'عمومی',
  is_sample boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- contact_messages — پیام‌های فرم تماس
-- ---------------------------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null default '',
  subject text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- audit_logs — گزارش ممیزی عملیات مدیریتی
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  actor_name text not null default '',
  action text not null,
  entity text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- تریگرهای updated_at
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'user_roles', 'doctors', 'services', 'doctor_schedules',
    'clinic_working_hours', 'clinic_holidays', 'clinic_blocked_slots',
    'appointments', 'clinic_equipment', 'clinic_settings', 'faqs',
    'reviews', 'gallery', 'contact_messages'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- تریگر ثبت تاریخچه تغییر وضعیت نوبت
-- ---------------------------------------------------------------------------
create or replace function public.log_appointment_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    insert into public.appointment_status_history (appointment_id, from_status, to_status, changed_by, actor_name, note)
    values (new.id, null, new.status, auth.uid(), 'سیستم', 'ثبت نوبت');
  elsif (tg_op = 'UPDATE' and new.status is distinct from old.status) then
    insert into public.appointment_status_history (appointment_id, from_status, to_status, changed_by, actor_name, note)
    values (new.id, old.status, new.status, auth.uid(), 'سیستم', '');
  end if;
  return new;
end;
$$;

drop trigger if exists appointment_status_history_trigger on public.appointments;
create trigger appointment_status_history_trigger
  after insert or update of status on public.appointments
  for each row execute function public.log_appointment_status();

-- ---------------------------------------------------------------------------
-- جلوگیری از حذف یا تنزل آخرین مدیر کل
-- ---------------------------------------------------------------------------
create or replace function public.protect_last_super_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  remaining integer;
begin
  if (tg_op = 'DELETE') then
    if old.role = 'super_admin' and old.is_active then
      select count(*) into remaining from public.user_roles where role = 'super_admin' and is_active and user_id <> old.user_id;
      if remaining = 0 then
        raise exception 'حذف آخرین مدیر کل مجاز نیست';
      end if;
    end if;
    return old;
  end if;

  if (old.role = 'super_admin' and old.is_active and (new.role <> 'super_admin' or new.is_active = false)) then
    select count(*) into remaining from public.user_roles where role = 'super_admin' and is_active and user_id <> old.user_id;
    if remaining = 0 then
      raise exception 'تنزل آخرین مدیر کل مجاز نیست';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_last_super_admin_trigger on public.user_roles;
create trigger protect_last_super_admin_trigger
  before update or delete on public.user_roles
  for each row execute function public.protect_last_super_admin();
