begin;
-- Shared CRM enrollment and publishing. No billing integration or automatic rank changes.
create table public.academy_modalities(name text primary key check(length(name) between 2 and 80),is_active boolean not null default true,updated_by uuid references public.admin_profiles(id));
insert into public.academy_modalities(name) values ('MMA'),('Brazilian Jiu-Jitsu'),('Muay Thai'),('Kickboxing'),('Wrestling'),('Conditioning'),('Private Training'),('Special Events');
alter table public.academy_modalities enable row level security;
create policy "Read active modalities" on public.academy_modalities for select to anon,authenticated using(is_active or public.is_admin());
grant select on public.academy_modalities to anon,authenticated;
create table public.member_enrollments(
 member_id uuid primary key references public.gym_members(id) on delete cascade,
 mode text not null check(mode in ('unlimited','single')),
 discipline text references public.academy_modalities(name),
 is_active boolean not null default true,
 updated_by uuid references public.admin_profiles(id),
 updated_at timestamptz not null default now(),
 check((mode='unlimited' and discipline is null) or (mode='single' and discipline is not null))
);
alter table public.member_enrollments enable row level security;
create policy "Read own enrollment or staff" on public.member_enrollments for select to authenticated using(public.owns_fighter_member(member_id) or public.is_admin());
grant select on public.member_enrollments to authenticated;
alter table public.class_series drop constraint class_series_discipline_check;
alter table public.class_series add column updated_by uuid references public.admin_profiles(id);
alter table public.class_series add column is_app boolean not null default false;
alter table public.class_series add column entry_kind text not null default 'class' check(entry_kind in ('class','event'));
insert into public.academy_modalities(name) select distinct discipline from public.class_series on conflict do nothing;
alter table public.class_series add constraint class_series_modality_fk foreign key(discipline) references public.academy_modalities(name);
create or replace function public.has_app_membership() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.gym_members where auth_user_id=auth.uid() and status='active');
$$;
revoke all on function public.has_app_membership() from public;
grant execute on function public.has_app_membership() to anon,authenticated;
drop policy "Public reads visible class series" on public.class_series;
create policy "Channel reads class series" on public.class_series for select to anon,authenticated using((is_active and (is_public or (is_app and public.has_app_membership()))) or public.current_admin_role() is not null);
drop policy "Public reads visible occurrences" on public.class_occurrences;
create policy "Channel reads occurrences" on public.class_occurrences for select to anon,authenticated using(exists(select 1 from public.class_series s where s.id=series_id and ((s.is_active and (s.is_public or(s.is_app and public.has_app_membership()))) or public.current_admin_role() is not null)));
-- Members must use filtered RPC: selecting raw JSON would disclose other modalities.
drop policy "Member reads own training" on public.member_training;
create policy "Staff reads training" on public.member_training for select to authenticated using(public.is_admin());
create function public.get_my_training() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare member_uuid uuid; p jsonb; permitted jsonb;
begin
 select id into member_uuid from public.gym_members where auth_user_id=auth.uid() and status='active';
 if member_uuid is null then raise exception 'Active member required';end if;
 select plan into p from public.member_training where member_id=member_uuid;
 if p is null then return null;end if;
 select coalesce(jsonb_agg(s.value),'[]'::jsonb) into permitted from jsonb_array_elements(coalesce(p->'skills','[]')) s(value)
 where exists(select 1 from public.member_enrollments e join public.academy_modalities m on m.name=s.value->>'discipline' and m.is_active where e.member_id=member_uuid and e.is_active and (e.mode='unlimited' or e.discipline=m.name));
 return jsonb_set(p,'{skills}',permitted);
end $$;
revoke all on function public.get_my_training() from public,anon;
grant execute on function public.get_my_training() to authenticated;
-- Record changes transactionally in the existing audit log.
create function public.audit_app_management() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.audit_log(actor_id,action,entity_type,after_data) values(coalesce(new.updated_by,auth.uid()),'update',TG_TABLE_NAME,to_jsonb(new));
 return new;
end $$;
create trigger enrollment_audit after insert or update on public.member_enrollments for each row execute function public.audit_app_management();
create trigger modality_audit after insert or update on public.academy_modalities for each row execute function public.audit_app_management();

create trigger publishing_audit after update on public.class_series for each row execute function public.audit_app_management();
revoke all on public.academy_modalities,public.member_enrollments from anon,authenticated;
grant select on public.academy_modalities to anon,authenticated;
grant select on public.member_enrollments to authenticated;
grant all on public.academy_modalities,public.member_enrollments to service_role;
create table public.academy_announcements(id uuid primary key default gen_random_uuid(),title text not null check(length(title) between 1 and 160),body text not null check(length(body) between 1 and 3000),is_public boolean not null default false,is_app boolean not null default false,is_active boolean not null default true,updated_by uuid references public.admin_profiles(id),updated_at timestamptz not null default now());
alter table public.academy_announcements enable row level security;
create policy "Channel reads announcements" on public.academy_announcements for select to anon,authenticated using((is_active and (is_public or(is_app and public.has_app_membership()))) or public.is_admin());
revoke all on public.academy_announcements from anon,authenticated;
grant select on public.academy_announcements to anon,authenticated;
grant all on public.academy_announcements to service_role;
create trigger announcement_audit after insert or update on public.academy_announcements for each row execute function public.audit_app_management();
commit;
