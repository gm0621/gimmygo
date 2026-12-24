begin;
-- Reuse the verified family's existing reminder opt-in, single daily job,
-- expiry, per-child links and atomic receipts. No new scheduled task.
create function gimmy.is_footprint(event_id text,entry jsonb) returns boolean
language sql immutable set search_path='' as $$
  select entry->>'kind'='activity' and (
    (entry->>'task'='mail-quiz' and event_id like 'fp-%')
    or (entry->>'task'='footprint-review' and event_id like 'fr-%'))
$$;
create function gimmy.recall_memory(snapshot jsonb) returns jsonb
language sql immutable set search_path='' as $$
  select jsonb_object_agg(subject,coalesce((
    select jsonb_object_agg(k,jsonb_build_object('grade',v->'grade','title','','trail',v->'trail'))
    from jsonb_each(case when jsonb_typeof(topics)='object' then topics else '{}'::jsonb end) as t(k,v)
    where jsonb_typeof(v->'trail')='array'
  ),'{}'::jsonb))
  from (values ('english',snapshot->'gimmygo.learning.english.v1'->'tutorMemory'),
               ('math',snapshot->'gimmygo.learning.math.v1'->'tutorMemory')) m(subject,topics)
$$;
revoke all on function gimmy.is_footprint(text,jsonb),gimmy.recall_memory(jsonb) from public,anon,authenticated,service_role;

create or replace function gimmy.issue_reminders(at_time timestamptz)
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
      and not coalesce(u.is_anonymous,false)
      and exists(select from gimmy.learners l where l.owner_id=p.owner_id and (
        coalesce(l.state->'gimmygo.learning.english.v1'->'tutorMemory','{}'::jsonb) not in ('{}'::jsonb,'null'::jsonb)
        or coalesce(l.state->'gimmygo.learning.math.v1'->'tutorMemory','{}'::jsonb) not in ('{}'::jsonb,'null'::jsonb)
        or exists(select from gimmy.events e where e.learner=l.id and (
          (e.entry->>'kind'='drill' and e.entry->>'task' in ('similar','spaced') and e.entry->>'success'='true')
          or (e.entry->>'kind'='activity' and e.entry->>'task'='mail-quiz' and e.id like 'fp-%'
            and e.entry#>>'{mailQuiz,right}'='2' and e.entry#>>'{mailQuiz,hints}'='0')))))
    on conflict do nothing;
  update gimmy.review_jobs j set ticket_hash=sha256(convert_to(ticket::text,'UTF8')),retry_at=at_time+interval '4 minutes'
    where j.id in (select id from gimmy.review_jobs where day=today and state in ('queued','sending')
      and attempts<3 and retry_at<=at_time order by attempts,id limit 8 for update skip locked);
  if found then return ticket; end if;
  return null;
end $$;
revoke all on function gimmy.issue_reminders from public,anon,authenticated,service_role;

create or replace function gimmy.reminders(action text,payload jsonb) returns jsonb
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
  miss jsonb;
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
        and p.stop_token is not null and not coalesce(u.is_anonymous,false) and p.email_hash=sha256(convert_to(lower(u.email),'UTF8')) for update of p;
    if dest is null then
      update gimmy.review_jobs set state='skipped',ticket_hash=null where id=batch.id;
      return '{"skip":true}';
    end if;
    if action='take_reminders' then
      update gimmy.review_jobs set attempts=attempts+1,state='sending',ticket_hash=null,retry_at=now()+interval '9 minutes'
        where id=batch.id returning * into batch;
      select jsonb_agg(jsonb_build_object('id',l.id,'name',l.nickname,'rev',l.revision,'memory',gimmy.recall_memory(l.state),
        'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
          where e.learner=l.id and (e.entry->>'kind' in ('exam','redo','drill') or gimmy.is_footprint(e.id,e.entry))),'[]'::jsonb),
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
        and not coalesce(u.is_anonymous,false) and p.email_hash=sha256(convert_to(lower(u.email),'UTF8')) for update of p)
      then return '{"error":"expired"}'; end if;
  end if;
  if action='review_context' then
    return jsonb_build_object('sample',sheet.job is null,'now',now_ms,'created',floor(extract(epoch from sheet.created_at)*1000),
      'rev',child.revision,'memory',gimmy.recall_memory(child.state),'targets',sheet.targets,'completed',sheet.completed,
      'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
        where e.learner=sheet.learner and (e.entry->>'kind' in ('exam','redo','drill') or gimmy.is_footprint(e.id,e.entry))),'[]'::jsonb));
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
    if entry#>>'{review,anchor}' is distinct from item->>'anchor' then raise exception 'bad_review'; end if;
    if item ? 'footprint' then
      if entry->>'kind' is distinct from 'activity' or entry->>'task' is distinct from 'footprint-review'
        or coalesce(entry->>'id','') !~ '^fr-[a-f0-9-]{36}$'
        or entry->'subject' is distinct from item->'subject'
        or entry->'grade' is distinct from item#>'{footprint,grade}'
        or entry->'mailUnit' is distinct from item#>'{footprint,unit}'
        or entry#>'{review,topic}' is distinct from item#>'{footprint,topic}'
        or entry#>'{review,stage}' is distinct from item->'stage'
        or entry#>'{review,due}' is distinct from item->'due'
        or jsonb_typeof(entry->'success') is distinct from 'boolean'
        then raise exception 'bad_footprint'; end if;
      if entry->'success'='false'::jsonb then
        miss:=payload->'miss';
        if miss->>'kind' is distinct from 'drill' or miss->>'task' is distinct from 'mail-miss'
          or miss->>'id' is distinct from ((entry->>'id')||'-0')
          or miss->'mailUnit' is distinct from entry->'mailUnit'
          or miss->'success' is distinct from 'false'::jsonb then raise exception 'bad_miss'; end if;
      end if;
    elsif entry->>'kind' is distinct from 'drill' or entry->>'task' is distinct from 'spaced' or
       entry->>'id' is distinct from ((entry->>'id')::uuid)::text then raise exception 'bad_review'; end if;
    update gimmy.learners set revision=revision+1,updated_at=now() where id=child.id returning * into child;
    insert into gimmy.events(learner,id,revision,entry) values(child.id,entry->>'id',child.revision,entry);
    if item ? 'footprint' then
      -- Only answers submitted here can queue an optional result email.
      -- Device imports cannot request a delivery by copying an event.
      insert into gimmy.result_jobs as r(learner,consent,group_id,event_ids)
      select child.id,p.result_token,sheet.job,array[entry->>'id'] from gimmy.mail_preferences p
        where p.owner_id=child.owner_id and p.result_token is not null and p.result_since<=now()
      on conflict(learner,consent,group_id) where state='pending' do update set
        event_ids=array_append(r.event_ids,entry->>'id'),changed_at=now(),retry_at=now()+interval '2 minutes',
        attempts=0,lease=null,ticket_hash=null;
    end if;
    if miss is not null then
      insert into gimmy.events(learner,id,revision,entry) values(child.id,miss->>'id',child.revision,miss);
    end if;
  end if;
  update gimmy.review_sheets set completed=completed||jsonb_build_object(payload->>'qid',
    jsonb_build_object('attempt',payload->>'attempt','result',payload->'result')) where token=sheet.token;
  return payload->'result';
end $$;
revoke all on function gimmy.reminders from public,anon,authenticated,service_role;
grant execute on function gimmy.reminders to service_role;
-- The original handlers authenticate the scoped key / one-use ticket and
-- check current consent first. Only then supplement their private context.
create function gimmy.with_recall(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  response jsonb;
  kid uuid;
  missed jsonb;
begin
  if action='continue_context' then
    response:=gimmy.continue_steps(action,payload);
    if not (response ? 'events') then return response; end if;
    select j.learner into kid from gimmy.step_links s join gimmy.result_jobs j on j.id=s.job
      where s.token=(payload->>'key')::uuid;
  elsif action='take_results' then
    response:=gimmy.results(action,payload);
    if not (response ? 'events') or response->>'isPractice'='true' then return response; end if;
    select j.learner into kid from gimmy.result_jobs j where j.id=(response->>'id')::uuid
      and j.lease=(response->>'lease')::uuid;
    if not coalesce((response->>'isStep')::boolean,false) then
      if exists(select from jsonb_array_elements_text(response->'anchors') a where a like 'foot:%') then
        return response||jsonb_build_object('recall',jsonb_build_object(
          'memory',(select gimmy.recall_memory(l.state) from gimmy.learners l where l.id=kid),
          'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id)
            from gimmy.events e where e.learner=kid and gimmy.is_footprint(e.id,e.entry)),'[]'::jsonb)));
      end if;
      return response;
    end if;
  else raise exception 'bad_action'; end if;
  -- A failed delayed check breaks the two-round streak. A fresh pair
  -- afterwards is one success, not a repeat of the old mastery.
  select jsonb_object_agg(k,at_ms) into missed from (
    select (entry->>'subject')||'/'||(entry->>'grade')||'/'||(entry#>>'{review,topic}') as k,
      max((entry->>'answeredAt')::numeric) as at_ms
    from gimmy.events where learner=kid and entry->>'task'='footprint-review'
      and entry->'success'='false'::jsonb and jsonb_typeof(entry->'answeredAt')='number'
    group by 1
  ) m where k is not null;
  return response||jsonb_build_object('missed',coalesce(missed,'{}'::jsonb));
end $$;
revoke all on function gimmy.with_recall from public,anon,authenticated,service_role;
grant execute on function gimmy.with_recall to service_role;

create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case
    when action in ('take_results','continue_context') then gimmy.with_recall(action,payload)
    when action in ('prepare_results','continue_save') then gimmy.continue_steps(action,payload)
    when action in ('boost_context','boost_save') then gimmy.boost(action,payload)
    when action in ('status','set_reminders','set_results','pause_results','set_practice_results','pause_practice_results','set_step_results','pause_step_results','settle_results')
      then gimmy.results(action,payload)
    when action in ('pause_reminders','take_reminders','issue_sheets','settle_reminders','review_context','review_submit')
      then gimmy.reminders(action,payload)
    when action in ('prepare_quiz','finish_quiz','record_miss','finish_set') then gimmy.mail_practice(action,payload)
    when action='save_and_preview' then gimmy.save_and_preview(payload)
    when action in ('issue_cards','step_context','step_save') then gimmy.step_mail(action,payload)
    when action='card_response' then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
notify pgrst, 'reload schema';
commit;
