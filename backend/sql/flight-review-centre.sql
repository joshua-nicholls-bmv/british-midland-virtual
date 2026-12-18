-- Run once in Supabase SQL Editor as postgres. Additive, no existing rows rewritten.
begin;
create table if not exists public.bmv_review_events (
 id bigint generated always as identity primary key,
 report_id uuid not null references public.pireps(id),
 actor uuid not null,
 actor_name text not null,
 action text not null check(action in ('cleared','advisory','clarification','training','rejected','reply')),
 private_note text, feedback text, evidence jsonb,
 recorded_at timestamptz not null default clock_timestamp()
);
alter table public.bmv_review_events enable row level security;
revoke all on public.bmv_review_events from public, anon, authenticated;
create index if not exists bmv_review_report_idx on public.bmv_review_events(report_id,id desc);

create or replace function public.bmv_review_info(report uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not exists(select from public.management_users where active and user_id=auth.uid()) then raise exception 'Management only'; end if;
 select jsonb_build_object(
 'events',coalesce((select jsonb_agg(to_jsonb(e) order by e.id) from public.bmv_review_events e where e.report_id=p.id),'[]'::jsonb),
 'history',(select jsonb_build_object(
 'reports',count(*) filter(where recent),'score',round(avg(h.flight_score::numeric) filter(where recent),1),
 'rate',round(avg(h.landing_rate_fpm::numeric) filter(where recent and h.landing_rate_fpm<0)),
 'flags',count(*) filter(where recent and (h.requires_review or decision is not null)),
 'advisories',count(*) filter(where recent and decision='advisory'),
 'rejections',count(*) filter(where recent and decision='rejected'),
 'minutes',sum(h.block_minutes),'type_minutes',sum(h.block_minutes) filter(where h.aircraft=p.aircraft),
 'type_reports',count(*) filter(where h.aircraft=p.aircraft),
 'type_score',round(avg(h.flight_score::numeric) filter(where recent and h.aircraft=p.aircraft),1)
 ) from (
 select x.*,coalesce(x.submitted_at,x.created_at)>=coalesce(p.submitted_at,p.created_at)-interval '30 days' as recent,
 (select r.decision from public.pirep_reviews r where r.pirep_id=x.id order by r.created_at desc limit 1) as decision
 from public.pireps x where x.pilot_id=p.pilot_id and x.id<>p.id and coalesce(x.submitted_at,x.created_at)<coalesce(p.submitted_at,p.created_at)
 ) h))
 into result from public.pireps p where p.id=report;
 return result;
end $$;

create or replace function public.bmv_review_update(report uuid, previous bigint, choice text, note text, message text)
returns bigint language plpgsql security definer set search_path='' as $$
declare f public.pireps%rowtype; last_event public.bmv_review_events%rowtype; who text; snapshot jsonb; saved bigint;
begin
 if auth.uid() is null or choice is null or choice not in ('cleared','advisory','clarification','training','rejected','reply') then raise exception 'Invalid action'; end if;
 note:=nullif(btrim(note),''); message:=nullif(btrim(message),'');
 if length(note)>2000 or length(message)>2000 or (choice<>'cleared' and (message is null or message !~ '[^[:space:]]')) then raise exception 'Feedback required or too long'; end if;
 if choice<>'reply' then
 select display_name into who from public.management_users where user_id=auth.uid() and active;
 if not found then raise exception 'Management only'; end if;
 end if;
 select * into f from public.pireps where id=report for update;
 if not found or f.requires_review is not true or exists(select from public.pirep_reviews r where r.pirep_id=report) then raise exception 'Report unavailable or already decided'; end if;
 select * into last_event from public.bmv_review_events e where e.report_id=report order by id desc limit 1;
 if coalesce(last_event.id,0) is distinct from previous then raise exception 'Review changed. Reload the report'; end if;
 if choice='reply' then
 if f.pilot_id is distinct from auth.uid() or last_event.action is distinct from 'clarification' or not exists(select from public.pilots where id=auth.uid() and lower(status::text)='active') then raise exception 'No open question'; end if;
 who:='Pilot';note:=null;
 else
 if choice='clarification' and last_event.action='clarification' then raise exception 'Already awaiting a reply'; end if;
 select jsonb_build_object('flagged',true,'score',f.flight_score,'assessment',f.landing_assessment,'rate',f.landing_rate_fpm,'deduction',f.score_deduction,'scoring',to_jsonb(f.debrief_data)->'landing_scoring') into snapshot;
 end if;
 insert into public.bmv_review_events(report_id,actor,actor_name,action,private_note,feedback,evidence)
 values(report,auth.uid(),coalesce(who,'Management'),choice,note,message,snapshot) returning id into saved;
 if choice in ('cleared','advisory','training','rejected') then
 -- Training is an advisory in the existing three-decision reports.
 insert into public.pirep_reviews(pirep_id,reviewer_id,decision,management_notes)
 values(report,auth.uid(),case when choice='training' then 'advisory' else choice end,
 case when choice='training' then 'Training referral. See Flight Review Centre.' else 'See Flight Review Centre for audit details.' end);
 update public.pireps set requires_review=false where id=report;
 end if;
 return saved;
end $$;

create or replace function public.bmv_review_inbox()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('report',p.id,'flight',p.flight_number,'route',p.departure||' – '||p.arrival,
 'id',e.id,'action',e.action,'message',e.feedback,'date',e.recorded_at,
 'can_reply',p.requires_review and e.action='clarification' and not exists(select from public.bmv_review_events later where later.report_id=p.id and later.id>e.id)) order by e.id desc),'[]'::jsonb)
 from public.pireps p join public.bmv_review_events e on p.id=e.report_id
 where p.pilot_id=auth.uid() and exists(select from public.pilots where id=auth.uid() and lower(status::text)='active')
$$;
create or replace function public.bmv_review_pending()
returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_object_agg(q.report_id,q.action),'{}'::jsonb) from (
 select distinct on(e.report_id) e.report_id,e.action from public.bmv_review_events e join public.pireps p on p.id=e.report_id
 where p.requires_review and exists(select from public.management_users where active and user_id=auth.uid())
 order by e.report_id,e.id desc) q
$$;
revoke all on function public.bmv_review_info(uuid),public.bmv_review_update(uuid,bigint,text,text,text),public.bmv_review_inbox(),public.bmv_review_pending() from public,anon;
grant execute on function public.bmv_review_info(uuid),public.bmv_review_update(uuid,bigint,text,text,text),public.bmv_review_inbox(),public.bmv_review_pending() to authenticated;
notify pgrst,'reload schema';
commit;
