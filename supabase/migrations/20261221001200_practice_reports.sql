begin;
-- Reuse the existing result dispatcher. The new consent is separate so no
-- family is enrolled implicitly and old links retain their original scope.
alter table gimmy.mail_preferences add column practice_token uuid unique,
  add column practice_since timestamptz;
alter table gimmy.result_jobs add column is_practice boolean not null default false;

create or replace function gimmy.reset_results() returns trigger language plpgsql set search_path='' as $$
begin
  if old.stop_token is distinct from new.stop_token or new.verified_at is null
    or old.email_hash is distinct from new.email_hash then
    new.result_token:=null;
    new.result_since:=null;
    new.practice_token:=null;
    new.practice_since:=null;
  end if;
  return new;
end $$;

-- A full set of three creates exactly one 'similar' event in all three
-- routes (result link, weekly mail practice, paired notebook). The first
-- two answers, page opens, hints and sample exercises never reach this trigger.
create function gimmy.queue_practice_report() returns trigger language plpgsql security definer set search_path='' as $$
declare
  pref gimmy.mail_preferences;
begin
  if jsonb_typeof(new.entry->'answeredAt') is distinct from 'number' or
    jsonb_typeof(new.entry->'practice') is distinct from 'object' or
    new.entry->>'id' is distinct from new.id then return new; end if;
  select p.* into pref from gimmy.learners l join gimmy.mail_preferences p on l.owner_id=p.owner_id
    join auth.users u on u.id=p.owner_id
    where l.id=new.learner and p.verified_at is not null and p.stop_token is not null
      and p.practice_token is not null and p.practice_since is not null and not coalesce(u.is_anonymous,false)
      and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'));
  if not found then return new; end if;
  if (new.entry->>'answeredAt')::numeric not between floor(extract(epoch from pref.practice_since)*1000)
    and floor(extract(epoch from now()+interval '5 minutes')*1000) then return new; end if;
  -- Restart the quiet window on each completed round. A worker currently
  -- calculating an older snapshot must not freeze or send it.
  insert into gimmy.result_jobs as r(learner,consent,group_id,event_ids,is_practice,retry_at)
    values(new.learner,pref.practice_token,new.learner,array[new.id],true,now()+interval '5 minutes')
    on conflict(learner,consent,group_id) where state='pending' do update set
      event_ids=array_append(r.event_ids,new.id),changed_at=now(),retry_at=excluded.retry_at,
      attempts=0,lease=null,ticket_hash=null;
  return new;
end $$;
revoke all on function gimmy.queue_practice_report from public,anon,authenticated,service_role;
create trigger record_practice_report after insert on gimmy.events for each row
  when (new.entry->>'kind'='drill' and new.entry->>'task'='similar')
  execute function gimmy.queue_practice_report();

create or replace function gimmy.results(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  pref gimmy.mail_preferences;
  batch gimmy.result_jobs;
  status jsonb;
  dest text;
  nickname text;
  anchors jsonb;
  since_ms bigint;
begin
  if action='pause_practice_results' then
    update gimmy.mail_preferences set practice_token=null,practice_since=null where practice_token=(payload->>'key')::uuid;
    return '{"ok":true}';
  end if;
  if action='pause_results' then
    update gimmy.mail_preferences set result_token=null,result_since=null where result_token=(payload->>'key')::uuid;
    return '{"ok":true}';
  end if;
  if action in ('status','set_reminders','set_results','set_practice_results') then
    status:=gimmy.reminders(case when action in ('set_results','set_practice_results') then 'status' else action end,payload);
    if status ? 'error' then return status; end if;
    select * into pref from gimmy.mail_preferences where owner_id=(payload->>'owner')::uuid for update;
    if action in ('set_results','set_practice_results') then
      if pref.verified_at is null or pref.stop_token is null then return '{"error":"verify_first"}'; end if;
      if jsonb_typeof(payload->'enabled') is distinct from 'boolean' then return '{"error":"bad_request"}'; end if;
      if action='set_practice_results' then
        update gimmy.mail_preferences set
          practice_token=case when (payload->>'enabled')::boolean then coalesce(practice_token,gen_random_uuid()) end,
          practice_since=case when (payload->>'enabled')::boolean then coalesce(practice_since,now()) end
          where owner_id=pref.owner_id returning * into pref;
      else
        update gimmy.mail_preferences set
          result_token=case when (payload->>'enabled')::boolean then coalesce(result_token,gen_random_uuid()) end,
          result_since=case when (payload->>'enabled')::boolean then coalesce(result_since,now()) end
          where owner_id=pref.owner_id returning * into pref;
      end if;
    end if;
    return status||jsonb_build_object('results',pref.result_token is not null,'practiceResults',pref.practice_token is not null);
  end if;
  if action='settle_results' then
    update gimmy.result_jobs set
      state=case when payload->>'result'='accepted' and state='sending' then 'accepted'
        when payload->>'result'='hold' and state='pending' then 'pending'
        when payload->>'result'='skipped' then 'skipped'
        when payload->>'result'='retry' and attempts<3 then state else 'failed' end,
      summary=case when payload->>'result'='retry' and attempts<3 then summary end,
      retry_at=case when payload->>'result'='hold' then 'infinity'::timestamptz else now()+interval '3 minutes' end,
      lease=null
      where id=(payload->>'id')::uuid and lease=(payload->>'lease')::uuid and state in ('pending','sending');
    return '{"ok":true}';
  end if;
  if action='take_results' then
    select * into batch from gimmy.result_jobs where ticket_hash=sha256(convert_to(payload->>'ticket','UTF8'))
      and retry_at>now() and state in ('pending','sending') and attempts<3
      order by id limit 1 for update skip locked;
    if not found then return '{"empty":true}'; end if;
  elsif action='prepare_results' then
    select * into batch from gimmy.result_jobs where id=(payload->>'id')::uuid
      and lease=(payload->>'lease')::uuid and state in ('pending','sending') and retry_at>now() for update;
    if not found then return '{"skip":true}'; end if;
  else return '{"error":"invalid"}'; end if;

  -- Revalidate the original verified address and consent before every delivery.
  select u.email,l.nickname,floor(extract(epoch from p.practice_since)*1000)
    into dest,nickname,since_ms from gimmy.learners l
    join gimmy.mail_preferences p on p.owner_id=l.owner_id join auth.users u on u.id=p.owner_id
    where l.id=batch.learner and (case when batch.is_practice then p.practice_token else p.result_token end)=batch.consent and p.verified_at is not null
      and p.stop_token is not null and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      and not coalesce(u.is_anonymous,false) for update of p;
  if dest is null then
    update gimmy.result_jobs set state='skipped',ticket_hash=null,lease=null,summary=null where id=batch.id;
    return '{"skip":true}';
  end if;
  if action='take_results' then
    update gimmy.result_jobs set lease=gen_random_uuid(),attempts=attempts+1,ticket_hash=null,retry_at=now()+interval '6 minutes'
      where id=batch.id returning * into batch;
    if batch.state='sending' then
      return jsonb_build_object('id',batch.id,'lease',batch.lease,'retry',true,'isPractice',batch.is_practice);
    end if;
    select jsonb_agg(t->>'anchor') into anchors from gimmy.review_sheets s
      cross join lateral jsonb_array_elements(s.targets) t
      where s.learner=batch.learner and s.job=batch.group_id and s.expires_at>now();
    return jsonb_build_object('id',batch.id,'lease',batch.lease,'ids',batch.event_ids,'name',nickname,
      'isPractice',batch.is_practice,'practiceSince',case when batch.is_practice then since_ms end,
      'now',floor(extract(epoch from now())*1000),'anchors',coalesce(anchors,'[]'::jsonb),
      'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
       where e.learner=batch.learner and e.entry->>'kind' in ('exam','redo','drill')),'[]'::jsonb));
  end if;
  -- Any new answer that arrived while the worker calculated the summary
  -- revoked this lease. Freeze a small snapshot for identical provider retries.
  if batch.state='pending' then
    if jsonb_typeof(payload->'summary') is distinct from 'object' then raise exception 'missing_summary'; end if;
    if batch.is_practice is distinct from coalesce(payload#>>'{summary,kind}'='practice',false)
      then raise exception 'wrong_summary_kind'; end if;
    update gimmy.result_jobs set state='sending',summary=payload->'summary' where id=batch.id returning * into batch;
  end if;
  return jsonb_build_object('address',dest,'pause',batch.consent,'summary',batch.summary);
end $$;
revoke all on function gimmy.results from public,anon,authenticated,service_role;
grant execute on function gimmy.results to service_role;

create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case
    when action in ('prepare_results','boost_context','boost_save') then gimmy.boost(action,payload)
    when action in ('status','set_reminders','set_results','pause_results','set_practice_results','pause_practice_results','take_results','settle_results')
      then gimmy.results(action,payload)
    when action in ('pause_reminders','take_reminders','issue_sheets','settle_reminders','review_context','review_submit')
      then gimmy.reminders(action,payload)
    when action in ('prepare_quiz','finish_quiz','record_miss','finish_set') then gimmy.mail_practice(action,payload)
    when action='save_and_preview' then gimmy.save_and_preview(payload)
    when action in ('issue_cards','card_response') then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
notify pgrst, 'reload schema';
commit;
