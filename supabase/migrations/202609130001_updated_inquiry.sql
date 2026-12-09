-- Keep prior migration history; align the inquiry schema with the new form.
alter table public.training_leads drop constraint training_leads_program_interest_check;
alter table public.training_leads add constraint training_leads_program_interest_check check (program_interest in ('MMA','BJJ','Brazilian Jiu-Jitsu','Muay Thai','Kickboxing','Fitness','Competition','Not Sure','Not Sure Yet','Private Coaching'));
alter table public.training_leads drop constraint training_leads_experience_level_check;
alter table public.training_leads add constraint training_leads_experience_level_check check (experience_level in ('Never trained','Never Trained','Beginner','Intermediate','Advanced','Competitor','Competitive Fighter'));
-- Existing inquiries remain intact; consent is recorded for new submissions.
alter table public.training_leads add column contact_consent boolean;
create or replace function public.submit_training_lead(payload jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if coalesce((payload->>'contact_consent')::boolean,false) is not true then raise exception 'CONSENT_REQUIRED'; end if;
 perform pg_advisory_xact_lock(981260908);
 if (select count(*) from public.training_leads where created_at>now()-interval '1 hour')>=100
 or exists(select 1 from public.training_leads where email=lower(payload->>'email') and created_at>now()-interval '5 minutes') then raise exception 'RATE_LIMIT'; end if;
 insert into public.training_leads(first_name,last_name,email,phone,program_interest,experience_level,preferred_contact_method,message,contact_consent)
 values(payload->>'first_name',payload->>'last_name',lower(payload->>'email'),payload->>'phone',payload->>'program_interest',payload->>'experience_level',payload->>'preferred_contact_method',payload->>'message',true);
end;
$$;
revoke all on function public.submit_training_lead(jsonb) from public,anon,authenticated;
grant execute on function public.submit_training_lead(jsonb) to service_role;
