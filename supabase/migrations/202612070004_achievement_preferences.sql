begin;
create function public.set_my_achievement_preferences(input jsonb) returns void language plpgsql security definer set search_path='' as $$
declare subject uuid; ids text[]; column_key text;
begin
 select id into subject from public.gym_members where auth_user_id=(select auth.uid());
 if subject is null then raise exception 'No linked member'; end if;
 perform pg_advisory_xact_lock(hashtextextended(subject::text,719));
 insert into public.member_achievement_state(member_id) values(subject) on conflict do nothing;
 if input ? 'pins' or input ? 'showcase' then
  column_key=case when input ? 'pins' then 'pins' else 'showcase' end;
  select array_agg(distinct value) into ids from jsonb_array_elements_text(input->column_key);
  ids=coalesce(ids,'{}');
  if cardinality(ids)>5 or exists(select 1 from unnest(ids) selected(id) where not exists(select 1 from public.achievement_definitions d where d.id=selected.id and (not (d.definition->>'secret')::boolean or exists(select 1 from public.member_achievement_awards a where a.member_id=subject and a.achievement_id=d.id and a.revoked_at is null)))) then raise exception 'Invalid selection'; end if;
  if column_key='showcase' and exists(select 1 from unnest(ids) selected(id) where not exists(select 1 from public.member_achievement_awards a where a.member_id=subject and a.achievement_id=selected.id and a.revoked_at is null)) then raise exception 'Only unlocked achievements may be showcased'; end if;
  if column_key='pins' then update public.member_achievement_state set pins=ids where member_id=subject;
  else update public.member_achievement_state set showcase=ids where member_id=subject; end if;
 end if;
end $$;
revoke all on function public.set_my_achievement_preferences(jsonb) from public,anon;
grant execute on function public.set_my_achievement_preferences(jsonb) to authenticated;
-- Explicit corrections retain award history; a negative ledger transaction reverses the original AP once.
create function public.correct_achievement_award(subject uuid,achievement text,reason text,actor uuid) returns void language plpgsql security definer set search_path='' as $$
declare award public.member_achievement_awards;
begin
 if length(trim(reason)) not between 10 and 2000 then raise exception 'Correction reason required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(subject::text,719));
 update public.member_achievement_awards set revoked_at=now() where member_id=subject and achievement_id=achievement and revoked_at is null returning * into award;
 if award.achievement_id is null then return; end if;
 insert into public.achievement_point_ledger(member_id,achievement_id,amount,reason) values(subject,achievement,-award.points,'correction') on conflict do nothing;
 insert into public.achievement_audit(actor_id,member_id,action,details) values(actor,subject,'revoke_award',jsonb_build_object('achievementId',achievement,'reason',reason,'points',award.points));
 update public.member_achievement_state set showcase=array_remove(showcase,achievement) where member_id=subject;
end $$;
revoke all on function public.correct_achievement_award(uuid,text,text,uuid) from public,anon,authenticated;
grant execute on function public.correct_achievement_award(uuid,text,text,uuid) to service_role;
commit;
