-- Fighter cards: staff-owned official results, member-owned cosmetics, immutable keepsakes.
begin;
create table public.fighter_disciplines (name text primary key check(length(name) between 1 and 100));
insert into public.fighter_disciplines values ('Mixed Martial Arts'),('Muay Thai'),('Brazilian Jiu-Jitsu'),('Kickboxing'),('Wrestling');
create table public.fighter_editions (name text primary key, unlock_requirement text not null default 'Staff approval');
insert into public.fighter_editions(name) values ('Rookie'),('Contender'),('Elite'),('Champion'),('Legendary'),('Mythic'),('Total Dominion'),('Founding Member'),('Annual Edition'),('Championship Edition'),('Special Event'),('Thailand Training Camp');
create table public.fighter_unlocks (
  member_id uuid references public.gym_members(id) on delete cascade,
  edition text references public.fighter_editions(name),
  granted_by uuid references auth.users(id), granted_at timestamptz not null default now(),
  primary key(member_id,edition)
);
create table public.fighter_results (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references public.gym_members(id) on delete cascade,
  discipline text not null references public.fighter_disciplines(name), level text not null check(level in ('Amateur','Professional')),
  event text not null check(length(event) between 1 and 200), date date not null check(date <= current_date),
  organization text not null default '', belt text not null default '', weight text not null default '', age text not null default '',
  format text not null default '', absolute boolean not null default false,
  outcome text not null check(outcome in ('Win','Loss','Draw','No contest')),
  method text not null check(method in ('KO','TKO','Submission','Decision','Points','Disqualification','Other')),
  placement text not null default '', medal text not null default '', title text not null default '', evidence text not null default '',
  status text not null default 'pending' check(status in ('pending','verified','rejected')),
  review_note text not null default '', reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index fighter_results_member on public.fighter_results(member_id,discipline,level);
create table public.fighter_designs (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references public.gym_members(id) on delete cascade,
  design jsonb not null check(jsonb_typeof(design)='object'), created_at timestamptz not null default now()
);
create table public.fighter_snapshots (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references public.gym_members(id) on delete cascade,
  snapshot jsonb not null, created_at timestamptz not null default now()
);
create or replace function public.owns_fighter_member(member_uuid uuid) returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.gym_members where id=member_uuid and auth_user_id=(select auth.uid()) and status='active')
$$;
create policy "Members read their CRM identity" on public.gym_members for select to authenticated using (auth_user_id=(select auth.uid()));
alter table public.fighter_disciplines enable row level security;
alter table public.fighter_editions enable row level security;
alter table public.fighter_unlocks enable row level security;
alter table public.fighter_results enable row level security;
alter table public.fighter_designs enable row level security;
alter table public.fighter_snapshots enable row level security;
create policy "Authenticated reads disciplines" on public.fighter_disciplines for select to authenticated using (true);
create policy "Authenticated reads editions" on public.fighter_editions for select to authenticated using (true);
create policy "Owner reads unlocks" on public.fighter_unlocks for select to authenticated using(public.owns_fighter_member(member_id));
create policy "Owner reads results" on public.fighter_results for select to authenticated using(public.owns_fighter_member(member_id));
create policy "Owner submits pending results" on public.fighter_results for insert to authenticated
with check(public.owns_fighter_member(member_id) and status='pending' and reviewed_by is null and reviewed_at is null and review_note='');
create policy "Owner reads designs" on public.fighter_designs for select to authenticated using(public.owns_fighter_member(member_id));
create policy "Owner inserts designs" on public.fighter_designs for insert to authenticated with check(public.owns_fighter_member(member_id));
create policy "Owner updates designs" on public.fighter_designs for update to authenticated using(public.owns_fighter_member(member_id)) with check(public.owns_fighter_member(member_id));
create policy "Owner reads snapshots" on public.fighter_snapshots for select to authenticated using(public.owns_fighter_member(member_id));
revoke all on public.fighter_disciplines,public.fighter_editions,public.fighter_unlocks,public.fighter_results,public.fighter_designs,public.fighter_snapshots from anon,authenticated;
grant select on public.fighter_disciplines,public.fighter_editions,public.fighter_unlocks,public.fighter_results,public.fighter_designs,public.fighter_snapshots to authenticated;
grant insert on public.fighter_results,public.fighter_designs to authenticated;
grant update(design) on public.fighter_designs to authenticated;
-- Upserts send member_id and id as well as design; RLS still enforces ownership.
grant update(id,member_id) on public.fighter_designs to authenticated;
create or replace function public.validate_fighter_design() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.design->>'id' is distinct from new.id::text
    or not exists(select 1 from public.fighter_disciplines where name=new.design->>'discipline')
    or coalesce(new.design->>'level','') not in ('Amateur','Professional')
    or coalesce(new.design->>'accent','') not in ('red','gold','violet','ice')
    or coalesce(new.design->>'frame','') not in ('Steel','Obsidian','Gilded')
    or coalesce(new.design->>'background','') not in ('Arena','Carbon','Scorpion')
    or coalesce(new.design->>'effect','') not in ('Shimmer','None')
    or coalesce(new.design->>'badge','') not in ('Top right','Top left')
    or length(coalesce(new.design->>'name','')) not between 1 and 60
    or length(coalesce(new.design->>'nickname',''))>40
  then raise exception 'Invalid card design'; end if;
  if coalesce(new.design->>'edition','') <> 'Rookie' and not exists(
    select 1 from public.fighter_unlocks where member_id=new.member_id and edition=new.design->>'edition'
  ) then raise exception 'Edition is locked'; end if;
  if jsonb_typeof(new.design->'featured') is distinct from 'array' then raise exception 'Invalid achievements'; end if;
  if jsonb_array_length(new.design->'featured')>3 or exists(
    select 1 from jsonb_array_elements_text(new.design->'featured') f(value)
    where not exists(select 1 from public.fighter_results where id::text=f.value and member_id=new.member_id and status='verified')
  ) then raise exception 'Only verified achievements may be featured'; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.member_id::text,1));
  if tg_op='INSERT' and not exists(select 1 from public.fighter_designs where id=new.id)
    and (select count(*) from public.fighter_designs where member_id=new.member_id)>=30
  then raise exception 'Loadout limit reached'; end if;
  return new;
end $$;
create trigger validate_fighter_design before insert or update on public.fighter_designs
for each row execute function public.validate_fighter_design();
create or replace function public.capture_fighter_snapshot(design_uuid uuid,milestone_label text,snapshot_uuid uuid) returns void
language plpgsql security definer set search_path='' as $$
declare d public.fighter_designs; member_name text; official jsonb;
begin
  select * into d from public.fighter_designs where id=design_uuid;
  if d.id is null or not public.owns_fighter_member(d.member_id) then raise exception 'Forbidden'; end if;
  if length(trim(milestone_label)) not between 1 and 80 then raise exception 'Invalid milestone'; end if;
  perform pg_advisory_xact_lock(hashtextextended(d.member_id::text,0));
  if (select count(*) from public.fighter_snapshots where member_id=d.member_id)>=100 then raise exception 'Collection full'; end if;
  select first_name||' '||last_name into member_name from public.gym_members where id=d.member_id;
  select coalesce(jsonb_agg(to_jsonb(r)-'evidence'-'review_note'-'reviewed_by'), '[]'::jsonb) into official from public.fighter_results r where member_id=d.member_id and status='verified';
  insert into public.fighter_snapshots(id,member_id,snapshot) values(snapshot_uuid,d.member_id,jsonb_build_object('id',snapshot_uuid,'label',trim(milestone_label),'created_at',now(),'design',d.design,'results',official,'memberName',member_name));
end $$;
revoke all on function public.capture_fighter_snapshot(uuid,text,uuid) from public,anon;
grant execute on function public.capture_fighter_snapshot(uuid,text,uuid) to authenticated;
commit;
