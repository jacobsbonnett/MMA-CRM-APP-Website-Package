-- Campo MMA administrative platform.
-- Apply after the two foundation migrations. Administrative writes are made
-- only by authenticated server actions after role checks; browser clients are
-- limited to the RLS-protected read access granted near the end of this file.

create type public.admin_role as enum ('super_admin', 'admin', 'coach');
create type public.lead_stage as enum (
  'new_lead', 'contact_attempted', 'contacted', 'trial_scheduled',
  'trial_completed', 'membership_offered', 'enrolled', 'lost'
);
create type public.membership_status as enum ('prospect', 'active', 'paused', 'expired', 'cancelled');
create type public.content_status as enum ('draft', 'published', 'archived');
create type public.recurrence_kind as enum ('none', 'daily', 'weekly', 'selected_weekdays', 'monthly');

create table public.coach_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  slug text not null unique,
  display_name text not null check (length(display_name) between 1 and 120),
  title text not null default 'Coach',
  bio text,
  disciplines text[] not null default '{}',
  credentials text[] not null default '{}',
  photo_url text,
  instagram_url text,
  is_public boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.coach_profiles (slug, display_name, title, disciplines, sort_order)
values
  ('ryder-campo', 'Ryder Campo', 'Founder & Head Coach', array['MMA','Brazilian Jiu-Jitsu','Muay Thai','Kickboxing'], 10),
  ('alex-johnson', 'Alex Johnson', 'Coach', '{}', 20)
on conflict (slug) do nothing;

create table public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (length(display_name) between 1 and 120),
  role public.admin_role not null,
  coach_profile_id uuid unique references public.coach_profiles(id) on delete set null,
  is_active boolean not null default true,
  mfa_required boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (role = 'coach' or coach_profile_id is null)
);

create table public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (length(first_name) between 1 and 80),
  last_name text check (length(last_name) <= 80),
  email text not null check (length(email) <= 254),
  phone text check (length(phone) <= 30),
  program_interest text not null,
  experience_level text,
  preferred_contact_method text not null default 'Email',
  contact_consent boolean not null default false,
  marketing_consent boolean not null default false,
  source text not null default 'Website inquiry',
  stage public.lead_stage not null default 'new_lead',
  assigned_coach_id uuid references public.coach_profiles(id) on delete set null,
  message text check (length(message) <= 3000),
  last_contact_at timestamptz,
  next_follow_up_at timestamptz,
  lost_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index crm_leads_email_key on public.crm_leads (lower(email));
create index crm_leads_pipeline_idx on public.crm_leads (stage, next_follow_up_at);
create index crm_leads_coach_idx on public.crm_leads (assigned_coach_id, created_at desc);

create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads(id) on delete cascade,
  author_id uuid not null references public.admin_profiles(id) on delete restrict,
  body text not null check (length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at desc);

create table public.crm_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.crm_leads(id) on delete cascade,
  actor_id uuid references public.admin_profiles(id) on delete set null,
  activity_type text not null,
  summary text not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index crm_activities_created_idx on public.crm_activities (created_at desc);

create table public.staff_tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  lead_id uuid references public.crm_leads(id) on delete cascade,
  assigned_to uuid references public.admin_profiles(id) on delete set null,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index staff_tasks_open_idx on public.staff_tasks (completed_at, due_at);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references public.admin_profiles(id) on delete cascade,
  title text not null,
  body text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.gym_members (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text,
  emergency_contact text,
  status public.membership_status not null default 'active',
  joined_at date not null default current_date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index gym_members_email_key on public.gym_members (lower(email));

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.gym_members(id) on delete cascade,
  plan_name text not null,
  starts_on date not null,
  ends_on date,
  status public.membership_status not null default 'active',
  created_at timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on)
);
create index memberships_expiry_idx on public.memberships (status, ends_on);

create table public.class_series (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  discipline text not null check (discipline in ('MMA','Brazilian Jiu-Jitsu','Muay Thai','Kickboxing','Conditioning','Private Training','Special Events')),
  coach_id uuid references public.coach_profiles(id) on delete set null,
  description text,
  location text,
  starts_on date not null,
  start_time time not null,
  end_time time not null,
  time_zone text not null default 'America/Denver',
  recurrence public.recurrence_kind not null default 'none',
  weekdays smallint[] not null default '{}',
  recurrence_until date,
  capacity integer check (capacity is null or capacity > 0),
  is_public boolean not null default true,
  is_trial_eligible boolean not null default false,
  booking_eligibility text not null default 'Members and approved trials',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time)
);

create table public.class_occurrences (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.class_series(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  coach_id uuid references public.coach_profiles(id) on delete set null,
  title_override text,
  location_override text,
  is_cancelled boolean not null default false,
  created_at timestamptz not null default now(),
  unique (series_id, starts_at),
  check (ends_at > starts_at)
);
create index class_occurrences_calendar_idx on public.class_occurrences (starts_at, ends_at);

create or replace function public.expand_class_series(series_uuid uuid) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  s public.class_series%rowtype;
  d date;
  last_day date;
  created_count integer := 0;
begin
  select * into s from public.class_series where id=series_uuid;
  if not found then raise exception 'CLASS_SERIES_NOT_FOUND'; end if;
  last_day := case when s.recurrence='none' then s.starts_on else least(coalesce(s.recurrence_until,s.starts_on+365),s.starts_on+365) end;
  for d in select generate_series(s.starts_on,last_day,interval '1 day')::date loop
    if (s.recurrence='none' and d=s.starts_on)
      or (s.recurrence='daily')
      or (s.recurrence='weekly' and extract(isodow from d)=extract(isodow from s.starts_on))
      or (s.recurrence='selected_weekdays' and (extract(isodow from d)::integer-1)=any(s.weekdays))
      or (s.recurrence='monthly' and extract(day from d)=extract(day from s.starts_on)) then
      insert into public.class_occurrences(series_id,starts_at,ends_at,coach_id)
      values(series_uuid,(d+s.start_time) at time zone s.time_zone,(d+s.end_time) at time zone s.time_zone,s.coach_id)
      on conflict(series_id,starts_at) do nothing;
      created_count := created_count + 1;
    end if;
  end loop;
  return created_count;
end;
$$;
revoke all on function public.expand_class_series(uuid) from public,anon,authenticated;
grant execute on function public.expand_class_series(uuid) to service_role;

create table public.trial_bookings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.crm_leads(id) on delete cascade,
  occurrence_id uuid not null references public.class_occurrences(id) on delete restrict,
  status text not null default 'scheduled' check (status in ('scheduled','attended','missed','cancelled')),
  created_by uuid references public.admin_profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (lead_id, occurrence_id)
);

create table public.class_attendance (
  id uuid primary key default gen_random_uuid(),
  occurrence_id uuid not null references public.class_occurrences(id) on delete cascade,
  member_id uuid references public.gym_members(id) on delete cascade,
  lead_id uuid references public.crm_leads(id) on delete cascade,
  status text not null default 'present' check (status in ('present','late','excused','absent')),
  recorded_by uuid not null references public.admin_profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  check ((member_id is not null)::integer + (lead_id is not null)::integer = 1)
);
create unique index class_attendance_member_key on public.class_attendance (occurrence_id,member_id) where member_id is not null;
create unique index class_attendance_lead_key on public.class_attendance (occurrence_id,lead_id) where lead_id is not null;

create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  body text not null,
  category text not null default 'Training',
  tags text[] not null default '{}',
  hero_image_url text,
  hero_image_alt text,
  seo_title text,
  seo_description text,
  status public.content_status not null default 'draft',
  author_id uuid references public.admin_profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  partner_type text not null default 'Sponsor' check (partner_type in ('Sponsor','Affiliate Partner')),
  website_url text,
  logo_url text,
  description text,
  is_public boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.affiliations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  affiliation_type text not null default 'Professional Affiliation',
  website_url text,
  logo_url text,
  description text,
  verified_on date,
  is_public boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.business_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.admin_profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.admin_profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);

create or replace function public.current_admin_role() returns public.admin_role
language sql stable security definer set search_path = '' as $$
  select role from public.admin_profiles
  where id = (select auth.uid()) and is_active = true
$$;

create or replace function public.current_coach_profile_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select coach_profile_id from public.admin_profiles
  where id = (select auth.uid()) and is_active = true
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(public.current_admin_role() in ('super_admin','admin'), false)
$$;

-- Replace the original inquiry RPC with an atomic CRM upsert and follow-up.
create or replace function public.submit_training_lead(payload jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  lead_uuid uuid;
begin
  if coalesce((payload->>'contact_consent')::boolean, false) is not true then
    raise exception 'CONSENT_REQUIRED';
  end if;
  perform pg_advisory_xact_lock(981260908);
  if (select count(*) from public.crm_leads where created_at > now() - interval '1 hour') >= 100
     or exists (
       select 1 from public.crm_leads
       where lower(email) = lower(payload->>'email')
         and updated_at > now() - interval '5 minutes'
     ) then raise exception 'RATE_LIMIT'; end if;

  insert into public.crm_leads (
    first_name,last_name,email,phone,program_interest,experience_level,
    preferred_contact_method,message,contact_consent,source,stage
  ) values (
    payload->>'first_name',payload->>'last_name',lower(payload->>'email'),
    nullif(payload->>'phone',''),payload->>'program_interest',payload->>'experience_level',
    payload->>'preferred_contact_method',nullif(payload->>'message',''),true,
    coalesce(nullif(payload->>'source',''),'Website inquiry'),'new_lead'
  )
  on conflict ((lower(email))) do update set
    first_name=excluded.first_name,last_name=excluded.last_name,
    phone=coalesce(excluded.phone,public.crm_leads.phone),
    program_interest=excluded.program_interest,experience_level=excluded.experience_level,
    preferred_contact_method=excluded.preferred_contact_method,
    message=coalesce(excluded.message,public.crm_leads.message),
    contact_consent=true,stage='new_lead',updated_at=now()
  returning id into lead_uuid;

  insert into public.crm_activities (lead_id,activity_type,summary,metadata)
  values (lead_uuid,'website_inquiry','New training inquiry received',jsonb_build_object('source',coalesce(payload->>'source','Website inquiry')));
  insert into public.staff_tasks (title,description,lead_id,due_at)
  values ('Follow up with new lead','Contact using their preferred method.',lead_uuid,now()+interval '1 day');
  insert into public.notifications (recipient_id,title,body,href)
  select id,'New training lead',(payload->>'first_name')||' submitted a training inquiry','/admin/crm/'||lead_uuid
  from public.admin_profiles where is_active=true and role in ('super_admin','admin');
end;
$$;
revoke all on function public.submit_training_lead(jsonb) from public, anon, authenticated;
grant execute on function public.submit_training_lead(jsonb) to service_role;

do $$ declare t text; begin
  foreach t in array array[
    'coach_profiles','admin_profiles','crm_leads','lead_notes','crm_activities',
    'staff_tasks','notifications','gym_members','memberships','class_series',
    'class_occurrences','trial_bookings','class_attendance','blog_posts',
    'partners','affiliations','business_settings','audit_log'
  ] loop execute format('alter table public.%I enable row level security', t); end loop;
end $$;

create policy "Public reads public coaches" on public.coach_profiles for select to anon, authenticated
using (is_public or public.is_admin() or id = public.current_coach_profile_id());
create policy "Staff reads own profile" on public.admin_profiles for select to authenticated
using (id = (select auth.uid()) or public.is_admin());
create policy "Staff reads permitted leads" on public.crm_leads for select to authenticated
using (public.is_admin() or assigned_coach_id = public.current_coach_profile_id());
create policy "Staff reads permitted lead notes" on public.lead_notes for select to authenticated
using (exists(select 1 from public.crm_leads l where l.id=lead_id and (public.is_admin() or l.assigned_coach_id=public.current_coach_profile_id())));
create policy "Staff reads permitted CRM activity" on public.crm_activities for select to authenticated
using (lead_id is null or exists(select 1 from public.crm_leads l where l.id=lead_id and (public.is_admin() or l.assigned_coach_id=public.current_coach_profile_id())));
create policy "Staff reads tasks" on public.staff_tasks for select to authenticated
using (public.is_admin() or assigned_to=(select auth.uid()) or exists(select 1 from public.crm_leads l where l.id=lead_id and l.assigned_coach_id=public.current_coach_profile_id()));
create policy "Staff reads notifications" on public.notifications for select to authenticated
using (recipient_id=(select auth.uid()));
create policy "Staff reads members" on public.gym_members for select to authenticated
using (public.current_admin_role() is not null);
create policy "Staff reads memberships" on public.memberships for select to authenticated
using (public.current_admin_role() is not null);
create policy "Public reads visible class series" on public.class_series for select to anon, authenticated
using ((is_public and is_active) or public.current_admin_role() is not null);
create policy "Public reads visible occurrences" on public.class_occurrences for select to anon, authenticated
using (exists(select 1 from public.class_series s where s.id=series_id and ((s.is_public and s.is_active) or public.current_admin_role() is not null)));
create policy "Staff reads trials" on public.trial_bookings for select to authenticated
using (public.current_admin_role() is not null);
create policy "Staff reads attendance" on public.class_attendance for select to authenticated
using (public.current_admin_role() is not null);
create policy "Public reads published posts" on public.blog_posts for select to anon, authenticated
using (status='published' or public.is_admin());
create policy "Public reads visible partners" on public.partners for select to anon, authenticated
using (is_public or public.is_admin());
create policy "Public reads visible affiliations" on public.affiliations for select to anon, authenticated
using (is_public or public.is_admin());
create policy "Admins read settings" on public.business_settings for select to authenticated
using (public.is_admin());
create policy "Super admins read audit log" on public.audit_log for select to authenticated
using (public.current_admin_role()='super_admin');

revoke all on all tables in schema public from anon, authenticated;
grant select on public.coach_profiles, public.class_series, public.class_occurrences,
  public.blog_posts, public.partners, public.affiliations to anon, authenticated;
grant select on public.admin_profiles, public.crm_leads, public.lead_notes,
  public.crm_activities, public.staff_tasks, public.notifications, public.gym_members,
  public.memberships, public.trial_bookings, public.class_attendance,
  public.business_settings, public.audit_log to authenticated;

-- Bootstrap the first Super Admin only after creating that person in Supabase Auth:
-- insert into public.admin_profiles (id,display_name,role)
-- values ('AUTH-USER-UUID','Owner name','super_admin');
