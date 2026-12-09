-- Definition publication is atomic: preserve prior versions and recalculate eligible records.
begin;
create function public.publish_achievement_definition(input jsonb,actor uuid) returns void language plpgsql security definer set search_path='' as $$
declare prior jsonb; revision integer; next_definition jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(input->>'id',720));
 select definition into prior from public.achievement_definitions where id=input->>'id';
 if input->>'collection'='core-v1' or prior->>'collection' in ('core-v1','limited-v1') then raise exception 'Protected launch collection'; end if;
 revision=coalesce((prior->>'version')::integer,0)+1;
 next_definition=input||jsonb_build_object('version',revision);
 perform public.achievement_rule_progress(input->'rule','{}');
 insert into public.achievement_definitions(id,definition) values(input->>'id',next_definition) on conflict(id) do update set definition=excluded.definition,updated_at=now();
 insert into public.achievement_definition_history(achievement_id,version,definition) values(input->>'id',revision,next_definition);
 insert into public.achievement_audit(actor_id,action,details) values(actor,'publish_definition',jsonb_build_object('id',input->>'id','version',revision));
 perform public.reconcile_achievements();
end $$;
revoke all on function public.publish_achievement_definition(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.publish_achievement_definition(jsonb,uuid) to service_role;
commit;
