begin;
create table public.member_training (
  member_id uuid primary key references public.gym_members(id) on delete cascade,
  plan jsonb not null check(jsonb_typeof(plan)='object'),
  revision integer not null default 0,
  updated_by uuid references public.admin_profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.member_training enable row level security;
create policy "Member reads own training" on public.member_training for select to authenticated
using(public.owns_fighter_member(member_id));
revoke all on public.member_training from anon,authenticated;
grant select on public.member_training to authenticated;
-- Only staff server actions can change mastery, goals, points, or achievement awards.
-- Members can request quest review without changing official completion or rewards.
create or replace function public.submit_training_quest(quest_id text,reflection text) returns void
language plpgsql security definer set search_path='' as $$
declare member_uuid uuid; current_plan jsonb; quest_index integer;
begin
  if length(trim(reflection)) not between 10 and 2000 then raise exception 'Invalid reflection';end if;
  select id into member_uuid from public.gym_members where auth_user_id=(select auth.uid()) and status='active';
  if member_uuid is null then raise exception 'Forbidden';end if;
  select plan into current_plan from public.member_training where member_id=member_uuid for update;
  if current_plan is null then raise exception 'No assigned training plan';end if;
  select (q.ordinality-1)::integer into quest_index from jsonb_array_elements(current_plan->'quests') with ordinality q(value,ordinality)
  where q.value->>'id'=quest_id and q.value->>'status'='available';
  if quest_index is null then raise exception 'Quest unavailable';end if;
  current_plan=jsonb_set(current_plan,array['quests',quest_index::text,'status'],'"pending"'::jsonb);
  current_plan=jsonb_set(current_plan,array['quests',quest_index::text,'evidence'],to_jsonb(trim(reflection)));
  update public.member_training set plan=current_plan,revision=revision+1,updated_at=now() where member_id=member_uuid;
end $$;
revoke all on function public.submit_training_quest(text,text) from public,anon;
grant execute on function public.submit_training_quest(text,text) to authenticated;
commit;
