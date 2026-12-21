begin;
-- Consent for results is independent of the evening reminder and defaults off.
alter table gimmy.mail_preferences add column result_token uuid unique,
  add column result_since timestamptz;
create function gimmy.reset_results() returns trigger language plpgsql set search_path='' as $$
begin
  if old.stop_token is distinct from new.stop_token or new.verified_at is null
    or old.email_hash is distinct from new.email_hash then
    new.result_token:=null;
    new.result_since:=null;
  end if;
  return new;
end $$;
revoke all on function gimmy.reset_results from public,anon,authenticated,service_role;
create trigger clear_results before update on gimmy.mail_preferences
  for each row execute function gimmy.reset_results();

create table gimmy.result_jobs(
  id uuid primary key default gen_random_uuid(),
  learner uuid not null references gimmy.learners(id) on delete cascade,
  consent uuid not null,
  group_id uuid not null,
  event_ids text[] not null,
  changed_at timestamptz not null default now(),
  retry_at timestamptz not null default now()+interval '2 minutes',
  state text not null default 'pending' check(state in ('pending','sending','accepted','failed','skipped')),
  attempts int not null default 0,
  ticket_hash bytea,
  lease uuid,
  summary jsonb
);
alter table gimmy.result_jobs enable row level security;
revoke all on gimmy.result_jobs from public,anon,authenticated,service_role;
create unique index result_pending on gimmy.result_jobs(learner,consent,group_id) where state='pending';
create index result_due on gimmy.result_jobs(retry_at) where state in ('pending','sending');
create index result_ticket on gimmy.result_jobs(ticket_hash) where ticket_hash is not null;

-- Both the scoped mail page and paired device sync append to this stream.
-- Group answers for the same sheet even when the child switches devices.
create function gimmy.queue_result() returns trigger language plpgsql security definer set search_path='' as $$
declare
  pref gimmy.mail_preferences;
  sheet_job uuid;
begin
  select p.* into pref from gimmy.learners l join gimmy.mail_preferences p on l.owner_id=p.owner_id
    join auth.users u on u.id=p.owner_id
    where l.id=new.learner and p.verified_at is not null and p.stop_token is not null
      and p.result_token is not null and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'));
  if not found or jsonb_typeof(new.entry->'answeredAt') is distinct from 'number' then return new; end if;
  -- Don't send imported history from before opt-in. Sunday report timestamps
  -- can be moved to Monday, so use the actual answer time.
  if (new.entry->>'answeredAt')::numeric not between floor(extract(epoch from pref.result_since)*1000)
    and floor(extract(epoch from now()+interval '5 minutes')*1000) then return new; end if;
  select s.job into sheet_job from gimmy.review_sheets s join gimmy.review_jobs j on j.id=s.job
    where s.learner=new.learner and s.expires_at>now() and j.state='accepted'
      and j.consent=pref.reminder_token and j.owner_id=pref.owner_id
      and s.targets @> jsonb_build_array(jsonb_build_object('anchor',new.entry#>>'{review,anchor}'))
    order by s.created_at desc limit 1;
  insert into gimmy.result_jobs as r(learner,consent,group_id,event_ids)
    values(new.learner,pref.result_token,coalesce(sheet_job,new.learner),array[new.id])
    on conflict(learner,consent,group_id) where state='pending' do update set
      event_ids=array_append(r.event_ids,new.id),changed_at=now(),retry_at=now()+interval '2 minutes',
      attempts=0,lease=null,ticket_hash=null;
  return new;
end $$;
revoke all on function gimmy.queue_result from public,anon,authenticated,service_role;
create trigger record_review_result after insert on gimmy.events for each row
  when (new.entry->>'kind'='drill' and new.entry->>'task'='spaced')
  execute function gimmy.queue_result();

create function gimmy.issue_results(at_time timestamptz) returns uuid language plpgsql security invoker set search_path='' as $$
declare ticket uuid:=gen_random_uuid();
begin
  delete from gimmy.result_jobs where changed_at<at_time-interval '8 days';
  update gimmy.result_jobs set state='failed',summary=null,lease=null,ticket_hash=null
    where state in ('pending','sending') and attempts>=3 and retry_at<=at_time;
  update gimmy.result_jobs j set ticket_hash=sha256(convert_to(ticket::text,'UTF8')),
    retry_at=at_time+interval '4 minutes',lease=null
    where j.id in (select id from gimmy.result_jobs where state in ('pending','sending')
      and attempts<3 and retry_at<=at_time order by retry_at,id limit 8 for update skip locked);
  if found then return ticket; end if;
  return null;
end $$;
revoke all on function gimmy.issue_results from public,anon,authenticated,service_role;
create function gimmy.send_results() returns bigint language plpgsql security invoker set search_path='' as $$
declare ticket uuid:=gimmy.issue_results(now());
begin
  if ticket is null then return null; end if;
  return net.http_post(url:='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail',
    headers:='{"Content-Type":"application/json"}'::jsonb,
    body:=jsonb_build_object('action','dispatch_results','ticket',ticket),timeout_milliseconds:=90000);
end $$;
revoke all on function gimmy.send_results from public,anon,authenticated,service_role;

create function gimmy.results(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  pref gimmy.mail_preferences;
  batch gimmy.result_jobs;
  status jsonb;
  dest text;
  nickname text;
  anchors jsonb;
begin
  if action='pause_results' then
    update gimmy.mail_preferences set result_token=null,result_since=null where result_token=(payload->>'key')::uuid;
    return '{"ok":true}';
  end if;
  if action in ('status','set_reminders','set_results') then
    status:=gimmy.reminders(case when action='set_results' then 'status' else action end,payload);
    if status ? 'error' then return status; end if;
    select * into pref from gimmy.mail_preferences where owner_id=(payload->>'owner')::uuid for update;
    if action='set_results' then
      if pref.verified_at is null or pref.stop_token is null then return '{"error":"verify_first"}'; end if;
      if jsonb_typeof(payload->'enabled') is distinct from 'boolean' then return '{"error":"bad_request"}'; end if;
      update gimmy.mail_preferences set
        result_token=case when (payload->>'enabled')::boolean then coalesce(result_token,gen_random_uuid()) end,
        result_since=case when (payload->>'enabled')::boolean then coalesce(result_since,now()) end
        where owner_id=pref.owner_id returning * into pref;
    end if;
    return status||jsonb_build_object('results',pref.result_token is not null);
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
  select u.email,l.nickname into dest,nickname from gimmy.learners l
    join gimmy.mail_preferences p on p.owner_id=l.owner_id join auth.users u on u.id=p.owner_id
    where l.id=batch.learner and p.result_token=batch.consent and p.verified_at is not null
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
      return jsonb_build_object('id',batch.id,'lease',batch.lease,'retry',true);
    end if;
    select jsonb_agg(t->>'anchor') into anchors from gimmy.review_sheets s
      cross join lateral jsonb_array_elements(s.targets) t
      where s.learner=batch.learner and s.job=batch.group_id and s.expires_at>now();
    return jsonb_build_object('id',batch.id,'lease',batch.lease,'ids',batch.event_ids,'name',nickname,
      'now',floor(extract(epoch from now())*1000),'anchors',coalesce(anchors,'[]'::jsonb),
      'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
       where e.learner=batch.learner and e.entry->>'kind' in ('exam','redo','drill')),'[]'::jsonb));
  end if;
  -- Any new answer that arrived while the worker calculated the summary
  -- revoked this lease. Freeze a small snapshot for identical provider retries.
  if batch.state='pending' then
    if jsonb_typeof(payload->'summary') is distinct from 'object' then raise exception 'missing_summary'; end if;
    update gimmy.result_jobs set state='sending',summary=payload->'summary' where id=batch.id returning * into batch;
  end if;
  return jsonb_build_object('address',dest,'pause',batch.consent,'summary',batch.summary);
end $$;
revoke all on function gimmy.results from public,anon,authenticated,service_role;
grant execute on function gimmy.results to service_role;

create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case
    when action in ('status','set_reminders','set_results','pause_results','take_results','prepare_results','settle_results')
      then gimmy.results(action,payload)
    when action in ('pause_reminders','take_reminders','issue_sheets','settle_reminders','review_context','review_submit')
      then gimmy.reminders(action,payload)
    when action in ('prepare_quiz','finish_quiz','record_miss','finish_set') then gimmy.mail_practice(action,payload)
    when action='save_and_preview' then gimmy.save_and_preview(payload)
    when action in ('issue_cards','card_response') then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
select cron.schedule('gimmygo-review-results','* * * * *','select gimmy.send_results()');
notify pgrst, 'reload schema';
commit;
