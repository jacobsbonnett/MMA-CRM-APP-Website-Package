-- Apply through Supabase migrations before enabling the inquiry form.
create table public.training_leads (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 first_name text not null check (length(first_name) between 1 and 80),
 last_name text check(length(last_name) <= 80),
 email text not null check(length(email) <= 254),
 phone text check(length(phone) <= 30),
 program_interest text not null check(program_interest in ('MMA','Brazilian Jiu-Jitsu','Muay Thai','Kickboxing','Private Coaching','Not Sure Yet')),
 experience_level text check(experience_level in ('Never Trained','Beginner','Intermediate','Advanced','Competitive Fighter')),
 preferred_contact_method text not null check(preferred_contact_method in ('Email','Phone','Text')),
 message text check(length(message) <= 3000),
 check(preferred_contact_method = 'Email' or phone is not null)
);
create index training_leads_email_created on public.training_leads(email,created_at);
alter table public.training_leads enable row level security;
revoke all on public.training_leads from anon, authenticated;
-- No browser policies: only the server service role can create/read leads.
create or replace function public.submit_training_lead(payload jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
 -- Serialize insert checks so limits remain atomic across serverless requests.
 perform pg_advisory_xact_lock(981260908);
 if (select count(*) from public.training_leads where created_at > now() - interval '1 hour') >= 100
 or exists(select 1 from public.training_leads where email=lower(payload->>'email') and created_at > now() - interval '5 minutes') then
  raise exception 'RATE_LIMIT';
 end if;
 insert into public.training_leads(first_name,last_name,email,phone,program_interest,experience_level,preferred_contact_method,message)
 values(payload->>'first_name',payload->>'last_name',lower(payload->>'email'),payload->>'phone',payload->>'program_interest',payload->>'experience_level',payload->>'preferred_contact_method',payload->>'message');
end;
$$;
revoke all on function public.submit_training_lead(jsonb) from public,anon,authenticated;
grant execute on function public.submit_training_lead(jsonb) to service_role;

create table public.member_profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 created_at timestamptz not null default now()
);
alter table public.member_profiles enable row level security;
grant select on public.member_profiles to authenticated;
create policy "Members read their own profile" on public.member_profiles for select to authenticated using ((select auth.uid())=id);
-- No self-write policy for progress, coaching roles, or memberships. Those features
-- must add separately reviewed schemas and coach authorization before going live.
