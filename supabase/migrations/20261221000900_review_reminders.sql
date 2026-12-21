begin;
-- Review mail has its own opt-in. Re-verifying or replacing a weekly
-- subscription never silently opts a family back into another type of mail.
alter table gimmy.mail_preferences add column reminder_token uuid unique,
  add column reminder_since timestamptz;
create function gimmy.reset_reminders() returns trigger language plpgsql set search_path='' as $$
begin
  if old.stop_token is distinct from new.stop_token or new.verified_at is null
    or old.email_hash is distinct from new.email_hash then
    new.reminder_token:=null;
    new.reminder_since:=null;
  end if;
  return new;
end $$;
revoke all on function gimmy.reset_reminders from public,anon,authenticated,service_role;
create trigger clear_reminders before update on gimmy.mail_preferences
  for each row execute function gimmy.reset_reminders();

create table gimmy.review_jobs(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references gimmy.mail_preferences(owner_id) on delete cascade,
  consent uuid not null,
  day date not null,
  state text not null default 'queued' check(state in ('queued','sending','accepted','skipped','failed')),
  attempts int not null default 0,
  retry_at timestamptz not null default now(),
  ticket_hash bytea,
  unique(owner_id,day)
);
create index review_ticket on gimmy.review_jobs(ticket_hash) where ticket_hash is not null;
create table gimmy.review_sheets(
  token uuid primary key default gen_random_uuid(),
  job uuid references gimmy.review_jobs(id) on delete cascade,
  learner uuid references gimmy.learners(id) on delete cascade,
  targets jsonb not null,
  completed jsonb not null default '{}',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check ((job is null)=(learner is null)),
  unique(job,learner)
);
create index review_learner on gimmy.review_sheets(learner);
alter table gimmy.review_jobs enable row level security;
alter table gimmy.review_sheets enable row level security;
revoke all on gimmy.review_jobs,gimmy.review_sheets from public,anon,authenticated,service_role;

-- Claim one family per local day. The worker replays the same notebook as
-- the app, so already-completed reviews and empty queues do not send mail.
create function gimmy.issue_reminders(at_time timestamptz)
returns uuid language plpgsql security invoker set search_path='' as $$
declare
  today date:=(at_time at time zone 'Asia/Taipei')::date;
  cutoff timestamptz:=(today+time '18:00') at time zone 'Asia/Taipei';
  ticket uuid:=gen_random_uuid();
begin
  if at_time<cutoff or at_time>=cutoff+interval '2 hours' then return null; end if;
  delete from gimmy.review_sheets where job is null and expires_at<=at_time;
  -- Keep only the immutable, already-notified anchors when links expire.
  update gimmy.review_sheets s set completed='{}',
    targets=(select jsonb_agg(jsonb_build_object('anchor',x->>'anchor')) from jsonb_array_elements(s.targets) x)
    where job is not null and expires_at<=at_time and (targets->0) ? 'question';
  update gimmy.review_jobs set state='failed',ticket_hash=null
    where state in ('queued','sending') and (day<today or (attempts>=3 and retry_at<=at_time));
  insert into gimmy.review_jobs(owner_id,consent,day,retry_at)
    select p.owner_id,p.reminder_token,today,at_time
    from gimmy.mail_preferences p join auth.users u on u.id=p.owner_id
    where p.reminder_token is not null and p.reminder_since<=cutoff and p.verified_at is not null
      and p.stop_token is not null and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      and exists(select from gimmy.learners l join gimmy.events e on e.learner=l.id
        where l.owner_id=p.owner_id and e.entry->>'kind'='drill'
        and e.entry->>'task' in ('similar','spaced') and e.entry->>'success'='true')
    on conflict do nothing;
  update gimmy.review_jobs j set ticket_hash=sha256(convert_to(ticket::text,'UTF8')),retry_at=at_time+interval '4 minutes'
    where j.id in (select id from gimmy.review_jobs where day=today and state in ('queued','sending')
      and attempts<3 and retry_at<=at_time order by attempts,id limit 8 for update skip locked);
  if found then return ticket; end if;
  return null;
end $$;
revoke all on function gimmy.issue_reminders from public,anon,authenticated,service_role;

create function gimmy.send_reminders() returns bigint language plpgsql security invoker set search_path='' as $$
declare ticket uuid:=gimmy.issue_reminders(now());
begin
  if ticket is null then return null; end if;
  return net.http_post(url:='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail',
    headers:='{"Content-Type":"application/json"}'::jsonb,
    body:=jsonb_build_object('action','dispatch_reminders','ticket',ticket),timeout_milliseconds:=90000);
end $$;
revoke all on function gimmy.send_reminders from public,anon,authenticated,service_role;

create function gimmy.reminders(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  pref gimmy.mail_preferences;
  batch gimmy.review_jobs;
  sheet gimmy.review_sheets;
  child gimmy.learners;
  children jsonb;
  status jsonb;
  dest text;
  item jsonb;
  entry jsonb;
  receipt jsonb;
  ids jsonb:='[]';
  now_ms bigint:=floor(extract(epoch from now())*1000);
begin
  if action='pause_reminders' then
    update gimmy.mail_preferences set reminder_token=null,reminder_since=null
      where reminder_token=(payload->>'key')::uuid;
    return '{"ok":true}';
  end if;
  if action in ('status','set_reminders') then
    status:=gimmy.coach_mail('status',payload);
    if status ? 'error' then return status; end if;
    select * into pref from gimmy.mail_preferences where owner_id=(payload->>'owner')::uuid for update;
    if action='set_reminders' then
      if pref.verified_at is null or pref.stop_token is null then return '{"error":"verify_first"}'; end if;
      if jsonb_typeof(payload->'enabled') is distinct from 'boolean' then return '{"error":"bad_request"}'; end if;
      update gimmy.mail_preferences set
        reminder_token=case when (payload->>'enabled')::boolean then coalesce(reminder_token,gen_random_uuid()) end,
        reminder_since=case when (payload->>'enabled')::boolean then coalesce(reminder_since,now()) end
        where owner_id=pref.owner_id returning * into pref;
    end if;
    return status||jsonb_build_object('reminders',pref.reminder_token is not null);
  end if;
  if action='settle_reminders' then
    update gimmy.review_jobs set state=case payload->>'result'
      when 'accepted' then 'accepted' when 'skipped' then 'skipped'
      when 'retry' then case when attempts<3 then 'queued' else 'failed' end else 'failed' end,
      retry_at=now()+interval '4 minutes',ticket_hash=null
      where id=(payload->>'id')::uuid and state='sending' and attempts=(payload->>'attempt')::int;
    return '{"ok":true}';
  end if;
  if action in ('take_reminders','issue_sheets') then
    if action='take_reminders' then
      select * into batch from gimmy.review_jobs where ticket_hash=sha256(convert_to(payload->>'ticket','UTF8'))
        and retry_at>now() and state in ('queued','sending') and attempts<3
        order by id limit 1 for update skip locked;
      if not found then return '{"empty":true}'; end if;
    else
      select * into batch from gimmy.review_jobs where id=(payload->>'id')::uuid
        and attempts=(payload->>'attempt')::int and state='sending' and retry_at>now() for update;
      if not found then return '{"skip":true}'; end if;
    end if;
    select u.email into dest from gimmy.mail_preferences p join auth.users u on u.id=p.owner_id
      where p.owner_id=batch.owner_id and p.reminder_token=batch.consent and p.verified_at is not null
        and p.stop_token is not null and p.email_hash=sha256(convert_to(lower(u.email),'UTF8')) for update of p;
    if dest is null then
      update gimmy.review_jobs set state='skipped',ticket_hash=null where id=batch.id;
      return '{"skip":true}';
    end if;
    if action='take_reminders' then
      update gimmy.review_jobs set attempts=attempts+1,state='sending',ticket_hash=null,retry_at=now()+interval '9 minutes'
        where id=batch.id returning * into batch;
      select jsonb_agg(jsonb_build_object('id',l.id,'name',l.nickname,'rev',l.revision,
        'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
          where e.learner=l.id and e.entry->>'kind' in ('exam','redo','drill')),'[]'::jsonb),
        'notified',coalesce((select jsonb_agg(t->>'anchor') from gimmy.review_sheets s
          join gimmy.review_jobs j on j.id=s.job cross join lateral jsonb_array_elements(s.targets) t
          where s.learner=l.id and j.state='accepted'),'[]'::jsonb)) order by l.id)
        into children from gimmy.learners l where l.owner_id=batch.owner_id;
      return jsonb_build_object('id',batch.id,'attempt',batch.attempts,'now',now_ms,'children',coalesce(children,'[]'::jsonb));
    end if;
    if jsonb_array_length(payload->'sheets') not between 1 and 8 then raise exception 'invalid_sheets'; end if;
    for item in select * from jsonb_array_elements(payload->'sheets') loop
      select * into child from gimmy.learners where id=(item->>'id')::uuid and owner_id=batch.owner_id
        and revision=(item->>'rev')::bigint for update;
      if not found then raise exception 'changed'; end if;
      if jsonb_array_length(item->'targets') not between 1 and 100 then raise exception 'invalid_targets'; end if;
      insert into gimmy.review_sheets(job,learner,targets,expires_at)
        values(batch.id,child.id,item->'targets',now()+interval '7 days')
        on conflict(job,learner) do update set targets=excluded.targets returning * into sheet;
      ids:=ids||jsonb_build_array(sheet.token);
    end loop;
    return jsonb_build_object('keys',ids,'address',dest,'pause',batch.consent);
  end if;
  if action not in ('review_context','review_submit') or action is null then return '{"error":"invalid"}'; end if;
  select * into sheet from gimmy.review_sheets where token=(payload->>'key')::uuid and expires_at>now() for update;
  if not found then return '{"error":"expired"}'; end if;
  if sheet.job is not null then
    select * into child from gimmy.learners where id=sheet.learner for update;
    if not found or not exists(select from gimmy.review_jobs j
      join gimmy.mail_preferences p on p.owner_id=j.owner_id and p.reminder_token=j.consent
      join auth.users u on u.id=p.owner_id
      where j.id=sheet.job and j.state='accepted' and j.owner_id=child.owner_id
        and p.verified_at is not null and p.stop_token is not null
        and p.email_hash=sha256(convert_to(lower(u.email),'UTF8')) for update of p)
      then return '{"error":"expired"}'; end if;
  end if;
  if action='review_context' then
    return jsonb_build_object('sample',sheet.job is null,'now',now_ms,'created',floor(extract(epoch from sheet.created_at)*1000),
      'rev',child.revision,'targets',sheet.targets,'completed',sheet.completed,
      'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
        where e.learner=sheet.learner and e.entry->>'kind' in ('exam','redo','drill')),'[]'::jsonb));
  end if;
  select value into item from jsonb_array_elements(sheet.targets) where value->>'id'=payload->>'qid';
  if not found then return '{"error":"changed"}'; end if;
  receipt:=sheet.completed->(payload->>'qid');
  if receipt is not null then
    if receipt->>'attempt'=payload->>'attempt' then return receipt->'result'; end if;
    return '{"error":"changed"}';
  end if;
  if sheet.job is not null then
    if child.revision is distinct from (payload->>'rev')::bigint then return '{"error":"stale"}'; end if;
    entry:=payload->'entry';
    if entry->>'kind' is distinct from 'drill' or entry->>'task' is distinct from 'spaced' or
       entry->'review'->>'anchor' is distinct from item->>'anchor' or
       entry->>'id' is distinct from ((entry->>'id')::uuid)::text then raise exception 'bad_review'; end if;
    update gimmy.learners set revision=revision+1,updated_at=now() where id=child.id returning * into child;
    insert into gimmy.events(learner,id,revision,entry) values(child.id,entry->>'id',child.revision,entry);
  end if;
  update gimmy.review_sheets set completed=completed||jsonb_build_object(payload->>'qid',
    jsonb_build_object('attempt',payload->>'attempt','result',payload->'result')) where token=sheet.token;
  return payload->'result';
end $$;
revoke all on function gimmy.reminders from public,anon,authenticated,service_role;
grant execute on function gimmy.reminders to service_role;
create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case when action in ('status','set_reminders','pause_reminders','take_reminders','issue_sheets','settle_reminders',
                              'review_context','review_submit') then gimmy.reminders(action,payload)
    when action in ('prepare_quiz','finish_quiz','record_miss','finish_set') then gimmy.mail_practice(action,payload)
    when action='save_and_preview' then gimmy.save_and_preview(payload)
    when action in ('issue_cards','card_response') then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
select cron.schedule('gimmygo-review-reminders','*/5 10-11 * * *','select gimmy.send_reminders()');
notify pgrst, 'reload schema';
commit;
