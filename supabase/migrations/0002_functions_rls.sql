-- ===========================================================================
-- کلینیک هموطن — توابع کمکی، RPCهای امن و RLS
-- Migration: 0002_functions_rls.sql
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- توابع کمکی نقش و مجوز
-- ---------------------------------------------------------------------------
create or replace function public.current_staff_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select ur.role
  from public.user_roles ur
  where ur.user_id = auth.uid()
    and ur.is_active = true
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() is not null;
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() = 'super_admin';
$$;

-- مجوز پیش‌فرض هر نقش + بازنویسی با آرایه permissions رکورد
create or replace function public.has_permission(p_permission text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and ur.is_active = true
      and (
        ur.role = 'super_admin'
        or p_permission = any (ur.permissions)
        or (
          coalesce(array_length(ur.permissions, 1), 0) = 0
          and p_permission = any (
            case ur.role
              when 'receptionist' then array['dashboard', 'appointments', 'appointments:manage', 'schedules', 'holidays', 'messages']
              when 'content_manager' then array['dashboard', 'doctors', 'services', 'equipment', 'content', 'gallery', 'reviews']
              else array[]::text[]
            end
          )
        )
      )
  );
$$;

grant execute on function public.current_staff_role() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_super_admin() to authenticated;
grant execute on function public.has_permission(text) to authenticated;

-- ---------------------------------------------------------------------------
-- فعال‌سازی RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.doctors enable row level security;
alter table public.services enable row level security;
alter table public.doctor_services enable row level security;
alter table public.doctor_schedules enable row level security;
alter table public.clinic_working_hours enable row level security;
alter table public.clinic_holidays enable row level security;
alter table public.clinic_blocked_slots enable row level security;
alter table public.appointments enable row level security;
alter table public.appointment_status_history enable row level security;
alter table public.clinic_equipment enable row level security;
alter table public.clinic_settings enable row level security;
alter table public.faqs enable row level security;
alter table public.reviews enable row level security;
alter table public.gallery enable row level security;
alter table public.contact_messages enable row level security;
alter table public.audit_logs enable row level security;

-- ------------------------------- profiles --------------------------------
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.has_permission('users'));

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists profiles_admin_all on public.profiles;
create policy profiles_admin_all on public.profiles
  for all to authenticated
  using (public.has_permission('users'))
  with check (public.has_permission('users'));

-- ------------------------------- user_roles -------------------------------
-- هر کارمند نقش خودش را می‌خواند؛ مدیریت کامل فقط با مجوز users
drop policy if exists user_roles_select_own on public.user_roles;
create policy user_roles_select_own on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_permission('users'));

drop policy if exists user_roles_manage on public.user_roles;
create policy user_roles_manage on public.user_roles
  for all to authenticated
  using (public.has_permission('users'))
  with check (public.has_permission('users'));

-- -------------------------------- doctors ---------------------------------
drop policy if exists doctors_public_read on public.doctors;
create policy doctors_public_read on public.doctors
  for select to anon, authenticated
  using (is_published = true and is_sample = false and deleted_at is null);

drop policy if exists doctors_staff_read on public.doctors;
create policy doctors_staff_read on public.doctors
  for select to authenticated
  using (public.has_permission('doctors'));

drop policy if exists doctors_staff_write on public.doctors;
create policy doctors_staff_write on public.doctors
  for all to authenticated
  using (public.has_permission('doctors'))
  with check (public.has_permission('doctors'));

-- -------------------------------- services --------------------------------
drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services
  for select to anon, authenticated
  using (is_published = true and deleted_at is null);

drop policy if exists services_staff_read on public.services;
create policy services_staff_read on public.services
  for select to authenticated
  using (public.has_permission('services'));

drop policy if exists services_staff_write on public.services;
create policy services_staff_write on public.services
  for all to authenticated
  using (public.has_permission('services'))
  with check (public.has_permission('services'));

-- ---------------------------- doctor_services -----------------------------
drop policy if exists doctor_services_public_read on public.doctor_services;
create policy doctor_services_public_read on public.doctor_services
  for select to anon, authenticated using (true);

drop policy if exists doctor_services_staff_write on public.doctor_services;
create policy doctor_services_staff_write on public.doctor_services
  for all to authenticated
  using (public.has_permission('doctors') or public.has_permission('services'))
  with check (public.has_permission('doctors') or public.has_permission('services'));

-- ---------------------------- doctor_schedules ----------------------------
drop policy if exists doctor_schedules_public_read on public.doctor_schedules;
create policy doctor_schedules_public_read on public.doctor_schedules
  for select to anon, authenticated using (is_active = true);

drop policy if exists doctor_schedules_staff_all on public.doctor_schedules;
create policy doctor_schedules_staff_all on public.doctor_schedules
  for all to authenticated
  using (public.has_permission('schedules') or public.has_permission('doctors'))
  with check (public.has_permission('schedules') or public.has_permission('doctors'));

-- --------------------------- clinic_working_hours --------------------------
drop policy if exists working_hours_public_read on public.clinic_working_hours;
create policy working_hours_public_read on public.clinic_working_hours
  for select to anon, authenticated using (true);

drop policy if exists working_hours_staff_all on public.clinic_working_hours;
create policy working_hours_staff_all on public.clinic_working_hours
  for all to authenticated
  using (public.has_permission('schedules'))
  with check (public.has_permission('schedules'));

-- ----------------------------- clinic_holidays -----------------------------
drop policy if exists holidays_public_read on public.clinic_holidays;
create policy holidays_public_read on public.clinic_holidays
  for select to anon, authenticated using (true);

drop policy if exists holidays_staff_all on public.clinic_holidays;
create policy holidays_staff_all on public.clinic_holidays
  for all to authenticated
  using (public.has_permission('holidays') or public.has_permission('schedules'))
  with check (public.has_permission('holidays') or public.has_permission('schedules'));

-- --------------------------- clinic_blocked_slots --------------------------
drop policy if exists blocked_slots_public_read on public.clinic_blocked_slots;
create policy blocked_slots_public_read on public.clinic_blocked_slots
  for select to anon, authenticated using (true);

drop policy if exists blocked_slots_staff_all on public.clinic_blocked_slots;
create policy blocked_slots_staff_all on public.clinic_blocked_slots
  for all to authenticated
  using (public.has_permission('schedules') or public.has_permission('holidays'))
  with check (public.has_permission('schedules') or public.has_permission('holidays'));

-- ------------------------------- appointments ------------------------------
-- هیچ کاربری مستقیماً نوبت‌ها را نمی‌خواند؛ فقط کارکنان با مجوز.
-- ثبت نوبت فقط از طریق RPC امن create_appointment انجام می‌شود.
drop policy if exists appointments_staff_read on public.appointments;
create policy appointments_staff_read on public.appointments
  for select to authenticated
  using (public.has_permission('appointments'));

drop policy if exists appointments_staff_update on public.appointments;
create policy appointments_staff_update on public.appointments
  for update to authenticated
  using (public.has_permission('appointments:manage'))
  with check (public.has_permission('appointments:manage'));

drop policy if exists appointments_staff_insert on public.appointments;
create policy appointments_staff_insert on public.appointments
  for insert to authenticated
  with check (public.has_permission('appointments:manage'));

-- ----------------------- appointment_status_history ------------------------
drop policy if exists appointment_history_staff_read on public.appointment_status_history;
create policy appointment_history_staff_read on public.appointment_status_history
  for select to authenticated
  using (public.has_permission('appointments'));

-- ثبت یادداشت تاریخچه هنگام تغییر زمان نوبت (تغییر وضعیت توسط تریگر ثبت می‌شود)
drop policy if exists appointment_history_staff_insert on public.appointment_status_history;
create policy appointment_history_staff_insert on public.appointment_status_history
  for insert to authenticated
  with check (public.has_permission('appointments:manage'));

-- ---------------------------- clinic_equipment -----------------------------
drop policy if exists equipment_public_read on public.clinic_equipment;
create policy equipment_public_read on public.clinic_equipment
  for select to anon, authenticated
  using (is_published = true and deleted_at is null);

drop policy if exists equipment_staff_read on public.clinic_equipment;
create policy equipment_staff_read on public.clinic_equipment
  for select to authenticated using (public.has_permission('equipment'));

drop policy if exists equipment_staff_write on public.clinic_equipment;
create policy equipment_staff_write on public.clinic_equipment
  for all to authenticated
  using (public.has_permission('equipment'))
  with check (public.has_permission('equipment'));

-- ---------------------------- clinic_settings ------------------------------
drop policy if exists settings_public_read on public.clinic_settings;
create policy settings_public_read on public.clinic_settings
  for select to anon, authenticated using (true);

drop policy if exists settings_staff_write on public.clinic_settings;
create policy settings_staff_write on public.clinic_settings
  for all to authenticated
  using (public.has_permission('settings') or public.has_permission('content'))
  with check (public.has_permission('settings') or public.has_permission('content'));

-- ---------------------------------- faqs ----------------------------------
drop policy if exists faqs_public_read on public.faqs;
create policy faqs_public_read on public.faqs
  for select to anon, authenticated using (is_published = true);

drop policy if exists faqs_staff_all on public.faqs;
create policy faqs_staff_all on public.faqs
  for all to authenticated
  using (public.has_permission('content'))
  with check (public.has_permission('content'));

-- --------------------------------- reviews --------------------------------
drop policy if exists reviews_public_read on public.reviews;
create policy reviews_public_read on public.reviews
  for select to anon, authenticated using (is_published = true);

drop policy if exists reviews_staff_all on public.reviews;
create policy reviews_staff_all on public.reviews
  for all to authenticated
  using (public.has_permission('reviews'))
  with check (public.has_permission('reviews'));

-- --------------------------------- gallery --------------------------------
drop policy if exists gallery_public_read on public.gallery;
create policy gallery_public_read on public.gallery
  for select to anon, authenticated
  using (is_published = true and deleted_at is null);

drop policy if exists gallery_staff_all on public.gallery;
create policy gallery_staff_all on public.gallery
  for all to authenticated
  using (public.has_permission('gallery'))
  with check (public.has_permission('gallery'));

-- ----------------------------- contact_messages ---------------------------
-- ثبت پیام از فرم تماس برای کاربر ناشناس مجاز است؛ خواندن فقط برای کارکنان.
drop policy if exists contact_messages_anon_insert on public.contact_messages;
create policy contact_messages_anon_insert on public.contact_messages
  for insert to anon, authenticated
  with check (
    length(full_name) between 3 and 80
    and phone ~ '^09[0-9]{9}$'
    and length(message) between 10 and 1500
  );

drop policy if exists contact_messages_staff_read on public.contact_messages;
create policy contact_messages_staff_read on public.contact_messages
  for select to authenticated using (public.has_permission('messages'));

drop policy if exists contact_messages_staff_update on public.contact_messages;
create policy contact_messages_staff_update on public.contact_messages
  for update to authenticated
  using (public.has_permission('messages'))
  with check (public.has_permission('messages'));

-- -------------------------------- audit_logs -------------------------------
drop policy if exists audit_logs_read on public.audit_logs;
create policy audit_logs_read on public.audit_logs
  for select to authenticated using (public.is_super_admin());

drop policy if exists audit_logs_insert on public.audit_logs;
create policy audit_logs_insert on public.audit_logs
  for insert to authenticated with check (public.is_staff());

-- ===========================================================================
-- RPC: ظرفیت مصرف‌شده هر بازه (بدون افشای اطلاعات نوبت‌ها)
-- ===========================================================================
create or replace function public.get_booked_slots(
  p_service_id uuid,
  p_doctor_id uuid,
  p_date date
)
returns table (slot_start timestamptz, used_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select a.slot_start, count(*)::bigint as used_count
  from public.appointments a
  where a.service_id = p_service_id
    and a.status in ('pending', 'confirmed')
    and (a.slot_start at time zone 'Asia/Tehran')::date = p_date
    and (
      (p_doctor_id is null and a.doctor_id is null)
      or a.doctor_id = p_doctor_id
    )
  group by a.slot_start;
$$;

grant execute on function public.get_booked_slots(uuid, uuid, date) to anon, authenticated;

-- ===========================================================================
-- RPC: ثبت اتمیک نوبت
-- ===========================================================================
create or replace function public.create_appointment(
  p_service_id uuid,
  p_doctor_id uuid,
  p_slot_start timestamptz,
  p_patient_name text,
  p_phone text,
  p_national_id text default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_service public.services;
  v_slot_end timestamptz;
  v_capacity integer;
  v_used integer;
  v_duplicate integer;
  v_code text;
  v_id uuid;
  v_weekday integer;
  v_local_date date;
  v_local_time time;
  v_range_ok boolean;
  v_lead_hours integer;
  v_max_days integer;
  v_phone text;
begin
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  if v_phone !~ '^09[0-9]{9}$' then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION');
  end if;
  if length(coalesce(p_patient_name, '')) < 3 then
    return jsonb_build_object('ok', false, 'code', 'VALIDATION');
  end if;
  if p_slot_start is null then
    return jsonb_build_object('ok', false, 'code', 'INVALID_SLOT');
  end if;

  select * into v_service
  from public.services
  where id = p_service_id and is_published = true and deleted_at is null;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'SERVICE_UNAVAILABLE');
  end if;

  if v_service.requires_doctor and p_doctor_id is null then
    return jsonb_build_object('ok', false, 'code', 'DOCTOR_REQUIRED');
  end if;

  if p_doctor_id is not null then
    perform 1 from public.doctors
      where id = p_doctor_id and is_published = true and deleted_at is null;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'DOCTOR_UNAVAILABLE');
    end if;
    -- پزشک باید به این خدمت متصل باشد
    perform 1 from public.doctor_services
      where doctor_id = p_doctor_id and service_id = p_service_id;
    if not found then
      return jsonb_build_object('ok', false, 'code', 'DOCTOR_UNAVAILABLE');
    end if;
  end if;

  select coalesce(nullif(value, '')::int, 2) into v_lead_hours
    from public.clinic_settings where key = 'booking_lead_hours';
  v_lead_hours := coalesce(v_lead_hours, 2);

  select coalesce(nullif(value, '')::int, 45) into v_max_days
    from public.clinic_settings where key = 'booking_max_days_ahead';
  v_max_days := coalesce(v_max_days, 45);

  v_local_date := (p_slot_start at time zone 'Asia/Tehran')::date;
  v_local_time := (p_slot_start at time zone 'Asia/Tehran')::time;
  v_weekday := extract(dow from v_local_date)::int;

  if p_slot_start < now() + make_interval(hours => v_lead_hours) then
    return jsonb_build_object('ok', false, 'code', 'INVALID_SLOT');
  end if;

  if v_local_date > (now() at time zone 'Asia/Tehran')::date + v_max_days then
    return jsonb_build_object('ok', false, 'code', 'INVALID_SLOT');
  end if;

  perform 1 from public.clinic_holidays
    where holiday_date = v_local_date and is_closed = true;
  if found then
    return jsonb_build_object('ok', false, 'code', 'INVALID_SLOT');
  end if;

  if p_doctor_id is not null then
    select bool_or(
             v_local_time >= ds.start_time
             and (v_local_time + make_interval(mins => v_service.duration_minutes)) <= ds.end_time
           )
      into v_range_ok
      from public.doctor_schedules ds
      where ds.doctor_id = p_doctor_id and ds.weekday = v_weekday and ds.is_active = true;
  else
    select bool_or(
             v_local_time >= ch.start_time
             and (v_local_time + make_interval(mins => v_service.duration_minutes)) <= ch.end_time
           )
      into v_range_ok
      from public.clinic_working_hours ch
      where ch.weekday = v_weekday and ch.is_closed = false;
  end if;

  if not coalesce(v_range_ok, false) then
    return jsonb_build_object('ok', false, 'code', 'INVALID_SLOT');
  end if;

  perform 1 from public.clinic_blocked_slots bs
    where bs.blocked_date = v_local_date
      and (bs.doctor_id is null or bs.doctor_id = p_doctor_id)
      and v_local_time >= bs.start_time
      and v_local_time < bs.end_time;
  if found then
    return jsonb_build_object('ok', false, 'code', 'INVALID_SLOT');
  end if;

  v_slot_end := p_slot_start + make_interval(mins => v_service.duration_minutes);

  -- قفل تراکنشی برای جلوگیری از رزرو هم‌زمان یک ظرفیت
  perform pg_advisory_xact_lock(
    hashtextextended(
      p_service_id::text || ':' || coalesce(p_doctor_id::text, '-') || ':' || p_slot_start::text,
      0
    )
  );

  select count(*) into v_duplicate
  from public.appointments a
  where a.service_id = p_service_id
    and a.slot_start = p_slot_start
    and a.phone = v_phone
    and a.status in ('pending', 'confirmed');

  if v_duplicate > 0 then
    return jsonb_build_object('ok', false, 'code', 'DUPLICATE');
  end if;

  select count(*) into v_used
  from public.appointments a
  where a.service_id = p_service_id
    and a.slot_start = p_slot_start
    and a.status in ('pending', 'confirmed')
    and (
      (p_doctor_id is null and a.doctor_id is null)
      or a.doctor_id = p_doctor_id
    );

  v_capacity := greatest(1, coalesce(v_service.capacity_per_slot, 1));

  if v_used >= v_capacity then
    return jsonb_build_object('ok', false, 'code', 'SLOT_FULL');
  end if;

  loop
    v_code := 'AF' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
    exit when not exists (select 1 from public.appointments where tracking_code = v_code);
  end loop;

  insert into public.appointments (
    tracking_code, service_id, doctor_id, slot_start, slot_end,
    patient_name, phone, national_id, notes, status, source
  ) values (
    v_code, p_service_id, p_doctor_id, p_slot_start, v_slot_end,
    trim(p_patient_name), v_phone, coalesce(p_national_id, ''), coalesce(p_notes, ''), 'pending', 'website'
  )
  returning id into v_id;

  return jsonb_build_object(
    'ok', true,
    'appointment_id', v_id,
    'tracking_code', v_code,
    'slot_start', p_slot_start,
    'slot_end', v_slot_end
  );
end;
$$;

revoke all on function public.create_appointment(uuid, uuid, timestamptz, text, text, text, text) from public;
grant execute on function public.create_appointment(uuid, uuid, timestamptz, text, text, text, text) to anon, authenticated;

-- ===========================================================================
-- RPC: پیگیری نوبت با کد پیگیری + شماره موبایل
-- ===========================================================================
create or replace function public.track_appointment(
  p_code text,
  p_phone text
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_appointment public.appointments;
  v_service_title text;
  v_doctor_name text;
  v_history jsonb;
  v_phone text;
begin
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');

  select * into v_appointment
  from public.appointments
  where upper(tracking_code) = upper(trim(coalesce(p_code, '')))
    and phone = v_phone
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'INVALID_CREDENTIALS');
  end if;

  select title into v_service_title from public.services where id = v_appointment.service_id;

  if v_appointment.doctor_id is not null then
    select (coalesce(title_prefix, 'دکتر') || ' ' || full_name) into v_doctor_name
    from public.doctors where id = v_appointment.doctor_id;
  end if;

  select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'to_status', h.to_status,
          'note', h.note,
          'created_at', h.created_at
        ) order by h.created_at
      ),
      '[]'::jsonb
    )
    into v_history
  from public.appointment_status_history h
  where h.appointment_id = v_appointment.id;

  return jsonb_build_object(
    'ok', true,
    'appointment', jsonb_build_object(
      'tracking_code', v_appointment.tracking_code,
      'status', v_appointment.status,
      'slot_start', v_appointment.slot_start,
      'slot_end', v_appointment.slot_end,
      'patient_name', v_appointment.patient_name,
      'phone', v_appointment.phone,
      'created_at', v_appointment.created_at,
      'service_title', coalesce(v_service_title, ''),
      'doctor_name', coalesce(v_doctor_name, '')
    ),
    'history', v_history
  );
end;
$$;

revoke all on function public.track_appointment(text, text) from public;
grant execute on function public.track_appointment(text, text) to anon, authenticated;
