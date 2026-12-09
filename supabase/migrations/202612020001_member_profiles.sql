-- Member-profile notes and free-trial tracking.

create table if not exists public.member_notes (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.gym_members(id) on delete cascade,
  author_id uuid references public.admin_profiles(id) on delete set null,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists member_notes_member_created_idx on public.member_notes(member_id, created_at desc);

alter table public.trial_bookings alter column lead_id drop not null;
alter table public.trial_bookings add column if not exists member_id uuid references public.gym_members(id) on delete cascade;
alter table public.trial_bookings drop constraint if exists trial_bookings_subject_check;
alter table public.trial_bookings add constraint trial_bookings_subject_check
  check ((lead_id is not null)::integer + (member_id is not null)::integer = 1);
create unique index if not exists trial_bookings_member_occurrence_key
  on public.trial_bookings(member_id, occurrence_id) where member_id is not null;

alter table public.member_notes enable row level security;
create policy "Staff reads member notes" on public.member_notes for select to authenticated
  using (public.current_admin_role() is not null);

revoke all on public.member_notes from anon, authenticated;
grant select on public.member_notes to authenticated;
