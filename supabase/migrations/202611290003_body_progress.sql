begin;
create table public.member_body_checkins (
  member_id uuid not null references public.gym_members(id) on delete cascade,
  date date not null,
  weight numeric(6,1) check(weight>0 and weight<=2000),
  body_fat numeric(4,1) check(body_fat>0 and body_fat<=99.9),
  waist numeric(5,1) check(waist>0 and waist<=200),
  updated_at timestamptz not null default now(),
  primary key(member_id,date),
  check(weight is not null or body_fat is not null or waist is not null)
);
alter table public.member_body_checkins enable row level security;
create policy "Member reads own body progress" on public.member_body_checkins for select to authenticated
using(public.owns_fighter_member(member_id));
revoke all on public.member_body_checkins from anon,authenticated;
grant select on public.member_body_checkins to authenticated;
-- Body measurements remain private and self-reported, separate from official skills and ranks.
create or replace function public.log_member_body_checkin(checkin_date date,weight_value numeric,fat_value numeric,waist_value numeric) returns void
language plpgsql security definer set search_path='' as $$
declare member_uuid uuid;
begin
  select id into member_uuid from public.gym_members where auth_user_id=(select auth.uid()) and status='active';
  if member_uuid is null then raise exception 'Forbidden';end if;
  if checkin_date is null or checkin_date>(now() at time zone 'America/Denver')::date then raise exception 'Invalid date';end if;
  if (weight_value is null and fat_value is null and waist_value is null)
    or (weight_value is not null and (weight_value<=0 or weight_value>2000))
    or (fat_value is not null and (fat_value<=0 or fat_value>99.9))
    or (waist_value is not null and (waist_value<=0 or waist_value>200))
  then raise exception 'Invalid measurement';end if;
  insert into public.member_body_checkins(member_id,date,weight,body_fat,waist)
  values(member_uuid,checkin_date,weight_value,fat_value,waist_value)
  on conflict(member_id,date) do update set
    weight=coalesce(excluded.weight,member_body_checkins.weight),
    body_fat=coalesce(excluded.body_fat,member_body_checkins.body_fat),
    waist=coalesce(excluded.waist,member_body_checkins.waist),updated_at=now();
end $$;
revoke all on function public.log_member_body_checkin(date,numeric,numeric,numeric) from public,anon;
grant execute on function public.log_member_body_checkin(date,numeric,numeric,numeric) to authenticated;
-- Staff progression writes and their complete before/after audit records commit together.
create or replace function public.audit_member_training_write() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if (select auth.role()) is distinct from 'service_role' then return new;end if;
  if new.updated_by is null then raise exception 'Staff actor required';end if;
  insert into public.audit_log(actor_id,action,entity_type,entity_id,before_data,after_data)
  values(new.updated_by,'training.plan_write','member_training',new.member_id::text,
    case when tg_op='UPDATE' then old.plan else null end,new.plan);
  return new;
end $$;
create trigger member_training_audit after insert or update on public.member_training
for each row execute function public.audit_member_training_write();
commit;
