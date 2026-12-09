begin;
create table public.achievement_definitions (
 id text primary key, definition jsonb not null, active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (definition->>'id'=id), check ((definition->>'points')::integer>=0)
);
create table public.member_achievement_awards (
 member_id uuid not null references public.gym_members(id), achievement_id text not null references public.achievement_definitions(id),
 unlocked_at timestamptz not null default now(), points integer not null, definition jsonb not null,
 evidence jsonb not null, revoked_at timestamptz, primary key(member_id,achievement_id)
);
create table public.achievement_point_ledger (
 id bigint generated always as identity primary key, member_id uuid not null references public.gym_members(id),
 achievement_id text not null, amount integer not null, reason text not null, created_at timestamptz not null default now(),
 unique(member_id,achievement_id,reason)
);
create table public.member_achievement_state (
 member_id uuid primary key references public.gym_members(id), facts jsonb not null default '{}',
 pins text[] not null default '{}', showcase text[] not null default '{}', seen_at timestamptz,
 sound boolean not null default false, animations boolean not null default true, leaderboard boolean not null default false,
 updated_at timestamptz not null default now(), check(cardinality(pins)<=5), check(cardinality(showcase)<=5)
);
-- Staff verifies an underlying accomplishment once; it can satisfy several achievement rules.
-- No body measurements or private health data appear in award evidence or member DTOs.
create table public.achievement_verified_milestones (
 id uuid primary key default gen_random_uuid(), member_id uuid not null references public.gym_members(id),
 metric text not null check(metric ~ '^[a-z][a-z0-9_.-]{0,99}$'), value numeric not null check(value>=0),
 evidence text not null check(length(evidence) between 10 and 2000),
 verified_by uuid not null references public.admin_profiles(id), verified_at timestamptz not null default now(),
 revoked_at timestamptz
);
create table public.achievement_audit (
 id bigint generated always as identity primary key, actor_id uuid, member_id uuid, action text not null,
 details jsonb not null, created_at timestamptz not null default now()
);
create table public.achievement_definition_history (
 achievement_id text not null, version integer not null, definition jsonb not null,
 saved_at timestamptz not null default now(), primary key(achievement_id,version)
);
alter table public.achievement_definitions enable row level security;
alter table public.member_achievement_awards enable row level security;
alter table public.achievement_point_ledger enable row level security;
alter table public.member_achievement_state enable row level security;
alter table public.achievement_verified_milestones enable row level security;
alter table public.achievement_audit enable row level security;
alter table public.achievement_definition_history enable row level security;
revoke all on public.achievement_definitions,public.member_achievement_awards,public.achievement_point_ledger,public.member_achievement_state,public.achievement_verified_milestones,public.achievement_audit,public.achievement_definition_history from anon,authenticated;
grant all on public.achievement_definitions,public.member_achievement_awards,public.achievement_point_ledger,public.member_achievement_state,public.achievement_verified_milestones,public.achievement_audit,public.achievement_definition_history to service_role;

create function public.achievement_rule_progress(rule jsonb, facts jsonb, depth integer default 0) returns numeric
language plpgsql immutable set search_path='' as $$
declare result numeric; child jsonb; current_value numeric; target numeric;
begin
 if depth>4 then raise exception 'Rule too deep'; end if;
 if rule ? 'all' or rule ? 'any' then
  result=case when rule ? 'all' then 100 else 0 end;
  if jsonb_array_length(coalesce(rule->'all',rule->'any')) not between 1 and 10 then raise exception 'Invalid group'; end if;
  for child in select value from jsonb_array_elements(coalesce(rule->'all',rule->'any')) loop
   if rule ? 'all' then result=least(result,public.achievement_rule_progress(child,facts,depth+1));
   else result=greatest(result,public.achievement_rule_progress(child,facts,depth+1)); end if;
  end loop;
  return result;
 end if;
 if not (facts ? (rule->>'metric')) then return 0; end if;
 current_value=(facts->>(rule->>'metric'))::numeric; target=(rule->>'value')::numeric;
 if (rule->>'op'='gte' and current_value>=target) or (rule->>'op'='eq' and current_value=target) or (rule->>'op'='lte' and current_value<=target) then return 100; end if;
 if rule->>'op'='gte' and target>0 then return greatest(0,least(99,floor(current_value/target*100))); end if;
 return 0;
end $$;

create function public.evaluate_member_achievements(subject uuid) returns void
language plpgsql security definer set search_path='' as $$
declare facts jsonb='{}'; plan jsonb='{}'; row record; def record; award_id text; ts timestamptz=now();
begin
 perform pg_advisory_xact_lock(hashtextextended(subject::text,719));
 -- Only staff-recorded milestones, never member-authored facts.
 select coalesce(jsonb_object_agg(metric,value),'{}') into facts from (
  select metric,max(value) value from public.achievement_verified_milestones where member_id=subject and revoked_at is null group by metric
 ) x;
 select mt.plan into plan from public.member_training mt where mt.member_id=subject and mt.updated_by is not null;
 plan=coalesce(plan,'{}');
 select count(*) total,
 count(*) filter(where extract(hour from o.starts_at at time zone 'America/Denver')<12) morning,
 count(*) filter(where extract(hour from o.starts_at at time zone 'America/Denver')>=17) evening,
 count(*) filter(where extract(isodow from o.starts_at at time zone 'America/Denver')>=6) weekend,
 count(*) filter(where lower(s.discipline) in ('bjj','brazilian jiu-jitsu')) bjj,
 count(*) filter(where lower(s.discipline)='muay thai') thai,
 count(*) filter(where lower(s.discipline) in ('mma','mixed martial arts')) mma,
 count(*) filter(where lower(s.discipline)='kickboxing') kickboxing,
 count(*) filter(where lower(s.discipline) in ('bjj','brazilian jiu-jitsu','wrestling')) grappling,
 count(*) filter(where lower(s.discipline) in ('muay thai','kickboxing')) striking,
 count(distinct case when lower(s.discipline)='mma' then 'mixed martial arts' when lower(s.discipline)='bjj' then 'brazilian jiu-jitsu' else lower(s.discipline) end) disciplines
 into row from public.class_attendance a join public.class_occurrences o on o.id=a.occurrence_id join public.class_series s on s.id=o.series_id
 where a.member_id=subject and a.status in ('present','late') and o.starts_at<=now() and not o.is_cancelled;
 facts=facts||jsonb_build_object('attendance.total',row.total,'attendance.morning',row.morning,'attendance.evening',row.evening,'attendance.weekend',row.weekend,'attendance.bjj',row.bjj,'attendance.muay-thai',row.thai,'attendance.mma',row.mma,'attendance.kickboxing',row.kickboxing,'attendance.grappling',row.grappling,'attendance.striking',row.striking,'attendance.disciplines',row.disciplines,'attendance.core-minimum',least(row.bjj,row.thai,row.mma,row.kickboxing));
 -- Longest streak of attended academy weeks. Staff accommodations are separately verified facts.
 with weeks as (select distinct date_trunc('week',o.starts_at at time zone 'America/Denver')::date day from public.class_attendance a join public.class_occurrences o on o.id=a.occurrence_id where a.member_id=subject and a.status in ('present','late') and o.starts_at<=now() and not o.is_cancelled), islands as (select day-(row_number() over(order by day))::integer*7 island from weeks), runs as (select count(*) n from islands group by island)
 select coalesce(max(n),0) total into row from runs;
 facts=facts||jsonb_build_object('attendance.weeks',greatest(row.total,coalesce((facts->>'attendance.accommodated-weeks')::numeric,0)));
 select count(*) total into row from (select o.starts_at-lag(o.starts_at) over(order by o.starts_at) gap from public.class_attendance a join public.class_occurrences o on o.id=a.occurrence_id where a.member_id=subject and a.status in ('present','late') and o.starts_at<=now() and not o.is_cancelled) x where gap>=interval '30 days';
 facts=facts||jsonb_build_object('attendance.comeback',row.total);
 select count(*) total into row from jsonb_array_elements(coalesce(plan->'skills','[]')) s where s->>'status'='mastered' and nullif(s->>'verifiedAt','') is not null and not coalesce((s->>'archived')::boolean,false);
 facts=facts||jsonb_build_object('mastery.total',row.total);
 for row in select lower(s->>'category') category,count(*) n from jsonb_array_elements(coalesce(plan->'skills','[]')) s where s->>'status'='mastered' and nullif(s->>'verifiedAt','') is not null and not coalesce((s->>'archived')::boolean,false) group by lower(s->>'category') loop
  if row.category is not null then facts=facts||jsonb_build_object('mastery.'||row.category,row.n); end if;
 end loop;
 select count(*) total into row from jsonb_array_elements(coalesce(plan->'skills','[]')) s where s->>'status'='mastered' and nullif(s->>'verifiedAt','') is not null and s->>'discipline'='Muay Thai' and not coalesce((s->>'archived')::boolean,false);
 facts=facts||jsonb_build_object('mastery.muay-thai',row.total);
 select count(*) total into row from jsonb_array_elements(coalesce(plan->'quests','[]')) q where q->>'status'='completed';
 facts=facts||jsonb_build_object('quests.completed',row.total);
 -- One competition can contain several matches. Count events and medals once.
 select count(distinct (event,date,organization)) events,count(*) filter(where outcome='Win') wins,
 count(distinct (event,date,organization,discipline,belt,weight,age,format,absolute)) filter(where medal<>'') medals,
 count(distinct (event,date,organization,discipline,belt,weight,age,format,absolute)) filter(where lower(medal) like '%gold%') gold,
 count(distinct discipline) disciplines,count(*) filter(where title<>'') titles,count(*) filter(where level='Professional') professional
 into row from public.fighter_results where member_id=subject and status='verified';
 facts=facts||jsonb_build_object('competition.events',row.events,'competition.wins',row.wins,'competition.medals',row.medals,'competition.gold',row.gold,'competition.disciplines',row.disciplines,'competition.titles',row.titles,'competition.professional',row.professional);
 insert into public.member_achievement_state(member_id,facts,updated_at) values(subject,facts,ts) on conflict(member_id) do update set facts=excluded.facts,updated_at=ts;
 for def in select * from public.achievement_definitions where active loop
  if public.achievement_rule_progress(def.definition->'rule',facts)=100 then
   award_id=null;
   insert into public.member_achievement_awards(member_id,achievement_id,points,definition,evidence)
   values(subject,def.id,(def.definition->>'points')::integer,def.definition,jsonb_build_object('source','verified academy records','evaluatedAt',ts,'facts',facts,'rule',def.definition->'rule'))
   on conflict do nothing returning achievement_id into award_id;
   if award_id is not null then
    insert into public.achievement_point_ledger(member_id,achievement_id,amount,reason) values(subject,award_id,(def.definition->>'points')::integer,'unlock');
    insert into public.achievement_audit(member_id,action,details) values(subject,'automatic_unlock',jsonb_build_object('achievementId',award_id,'version',def.definition->'version'));
   end if;
  end if;
 end loop;
end $$;

create function public.achievement_source_changed() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op<>'INSERT' and old.member_id is not null then perform public.evaluate_member_achievements(old.member_id); end if;
 if tg_op<>'DELETE' and new.member_id is not null and (tg_op='INSERT' or new.member_id is distinct from old.member_id) then perform public.evaluate_member_achievements(new.member_id); end if;
 return null;
end $$;
create trigger achievement_attendance after insert or update or delete on public.class_attendance for each row execute function public.achievement_source_changed();
create trigger achievement_training after insert or update or delete on public.member_training for each row execute function public.achievement_source_changed();
create trigger achievement_results after insert or update or delete on public.fighter_results for each row execute function public.achievement_source_changed();
create trigger achievement_milestones after insert or update or delete on public.achievement_verified_milestones for each row execute function public.achievement_source_changed();

create function public.reconcile_achievements() returns void language plpgsql security definer set search_path='' as $$
declare member record; begin for member in select id from public.gym_members loop perform public.evaluate_member_achievements(member.id); end loop; end $$;

create function public.get_my_achievements() returns jsonb language plpgsql security definer set search_path='' as $$
declare subject uuid; result jsonb; state public.member_achievement_state;
begin
 select id into subject from public.gym_members where auth_user_id=(select auth.uid());
 if subject is null then raise exception 'No linked member'; end if;
 select * into state from public.member_achievement_state where member_id=subject;
 select jsonb_build_object('connected',true,'demo',false,'corePoints',coalesce(sum(a.points) filter(where a.revoked_at is null and a.definition->>'collection'='core-v1'),0),
 'limitedPoints',coalesce(sum(a.points) filter(where a.revoked_at is null and a.definition->>'collection'<>'core-v1'),0),
 'maxPoints',10000,'items',coalesce(jsonb_agg(
 case when (d.definition->>'secret')::boolean and (a.achievement_id is null or a.revoked_at is not null) then
 jsonb_build_object('id',d.id,'name','Secret achievement','description','Keep training. Discover your own story.','category','Secret','rarity','Common','points',0,'artwork','','secret',true,'collection',d.definition->>'collection','version',1,'track','universal','current',0,'target',1,'percent',0,'unlockedAt',null,'pinned',false,'showcased',false)
 else (coalesce(a.definition,d.definition)-'rule') || jsonb_build_object('points',coalesce(a.points,(d.definition->>'points')::integer),'current',coalesce(state.facts->>(d.definition->'rule'->>'metric'),'0')::numeric,'target',coalesce(d.definition->'rule'->'value','1'::jsonb),'percent',case when a.achievement_id is not null and a.revoked_at is null then 100 else public.achievement_rule_progress(d.definition->'rule',coalesce(state.facts,'{}')) end,'unlockedAt',case when a.revoked_at is null then a.unlocked_at end,'pinned',d.id=any(coalesce(state.pins,'{}')),'showcased',d.id=any(coalesce(state.showcase,'{}'))) end order by d.id),'[]')) into result
 from public.achievement_definitions d left join public.member_achievement_awards a on a.achievement_id=d.id and a.member_id=subject where d.active or a.achievement_id is not null;
 return result;
end $$;
revoke all on function public.achievement_rule_progress(jsonb,jsonb,integer),public.evaluate_member_achievements(uuid),public.achievement_source_changed(),public.reconcile_achievements(),public.get_my_achievements() from public,anon,authenticated;
grant execute on function public.evaluate_member_achievements(uuid),public.reconcile_achievements() to service_role;
grant execute on function public.get_my_achievements() to authenticated;
commit;
