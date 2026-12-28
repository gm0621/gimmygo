begin;
set local lock_timeout='3s';
-- The existing practice engine now has a third source. Each link still
-- belongs to exactly one of a result job, a demo, or a weekly learner.
alter table gimmy.boost_links
  add column weekly_learner uuid references gimmy.learners(id) on delete cascade,
  add column weekly_job uuid references gimmy.mail_jobs(id) on delete cascade,
  drop constraint boost_links_check,
  add constraint boost_source check (
    num_nonnulls(job,sample_events,weekly_learner)=1 and
    (weekly_job is null or weekly_learner is not null)
  );
create unique index boost_weekly_once on gimmy.boost_links
  (weekly_learner,(coalesce(weekly_job,'00000000-0000-0000-0000-000000000000'::uuid)),(scope->>'anchor'))
  where weekly_learner is not null;

-- The worker supplies just the child's id and a completed game event.
-- Reconstruct the allowed question from the stored footprint, never from
-- URL parameters. Dashboard launches require owner auth on every request.
create function gimmy.weekly_game_keys(payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  batch gimmy.mail_jobs;
  account uuid;
  item jsonb;
  kid uuid;
  target jsonb;
  posted timestamptz;
  monday date;
  deadline timestamptz;
  launch uuid;
  issued jsonb:='[]';
begin
  if payload ? 'job' then
    select j.* into batch from gimmy.mail_jobs j
      join gimmy.mail_preferences p on p.owner_id=j.owner_id and p.stop_token=j.consent
      join auth.users u on u.id=p.owner_id
      where j.id=(payload->>'job')::uuid and j.state='sending' and j.ticket_hash is null
        and p.verified_at is not null and not coalesce(u.is_anonymous,false)
        and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      for update of j;
    if not found then return '{"error":"expired"}'; end if;
    account:=batch.owner_id;
  else
    account:=(payload->>'owner')::uuid;
    if account is null or jsonb_array_length(payload->'games')<>1 then return '{"error":"expired"}'; end if;
  end if;
  if jsonb_typeof(payload->'games') is distinct from 'array' then return '{"error":"invalid"}'; end if;
  for item in select value from jsonb_array_elements(payload->'games') loop
    kid:=(item->>'child')::uuid;
    select jsonb_build_object('unit',m.entry->'mailUnit','anchor',a.id,
      'refs',jsonb_build_array(jsonb_build_object('parent',m.id,'number',m.entry#>'{item,number}','review',null)),
      'practiceSince',case when jsonb_typeof(a.entry#>'{practice,coach,firstPlay}')='number'
        and (a.entry#>>'{practice,coach,firstPlay}')::numeric between 0 and (a.entry->>'answeredAt')::numeric
        then a.entry#>'{practice,coach,firstPlay}' else '0'::jsonb end),
      to_timestamp((a.entry->>'time')::double precision/1000)
    into target,posted from gimmy.learners l
      join gimmy.events a on a.learner=l.id and a.id=item->>'anchor'
      join gimmy.events m on m.learner=l.id and m.id=a.entry->>'parent'
      join gimmy.events f on f.learner=l.id and f.id=left(m.id,-2)
    where l.id=kid and l.owner_id=account and l.created_at<=coalesce(batch.cutoff,now())
      and a.entry->>'task'='similar' and a.entry->>'kind'='drill' and a.entry->'success'='false'::jsonb
      and a.entry#>'{practice,coach,game}' in ('1'::jsonb,'2'::jsonb)
      and m.id ~ '^fr-[a-f0-9-]{36}-0$' and m.entry->>'task'='mail-miss'
      and f.entry->>'task'='footprint-review' and f.entry->'success'='false'::jsonb
      and m.entry->'mailUnit'=a.entry->'mailUnit' and f.entry->'mailUnit'=m.entry->'mailUnit'
      and f.entry#>'{review,topic}'=a.entry#>'{practice,coach,topic}';
    if target is null or posted is null or posted>coalesce(batch.cutoff,now()) then
      -- A removed or incomplete source must not suppress a sibling's report.
      -- Keep the slot empty so later links can never shift to another child.
      if batch.id is null then return '{"error":"expired"}'; end if;
      issued:=issued||'[null]'::jsonb;
      continue;
    end if;
    monday:=date_trunc('week',posted at time zone 'Asia/Taipei')::date;
    deadline:=((monday+13)+time '20:00') at time zone 'Asia/Taipei';
    if now()>=deadline or (batch.id is not null and monday<>batch.monday) then return '{"error":"expired"}'; end if;
    target:=target||jsonb_build_object('weeklyFrom',floor(extract(epoch from
        ((monday+7)::timestamp at time zone 'Asia/Taipei'))*1000));
    insert into gimmy.boost_links(weekly_learner,weekly_job,scope,slot,expires_at)
      values(kid,batch.id,target,0,deadline) on conflict do nothing;
    select token into strict launch from gimmy.boost_links where weekly_learner=kid
      and weekly_job is not distinct from batch.id and scope->>'anchor'=item->>'anchor' and expires_at>now();
    issued:=issued||jsonb_build_array(launch);
  end loop;
  return jsonb_build_object('gameKeys',issued);
end $$;
revoke all on function gimmy.weekly_game_keys from public,anon,authenticated,service_role;

create or replace function gimmy.boost(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  link gimmy.boost_links;
  child gimmy.learners;
  prepared jsonb;
  coaching jsonb;
  keys jsonb:='[]';
  item jsonb;
  pos int:=0;
  entry jsonb;
  new_attempt uuid:=(payload->>'attempt')::uuid;
begin
  if action='issue_weekly_games' then return gimmy.weekly_game_keys(payload); end if;
  if action='prepare_results' then
    prepared:=gimmy.results(action,payload);
    if prepared->'summary' is null then return prepared; end if;
    delete from gimmy.boost_links where expires_at<=now();
    -- The summary is frozen by the existing result job. A Resend retry must
    -- use exactly the same opaque keys, in the same order.
    for item in select value from jsonb_array_elements(
      case when prepared#>>'{summary,kind}'='practice' then prepared#>'{summary,topics}'
           else prepared#>'{summary,groups,strengthen}' end) loop
      if item ? 'scope' then
        insert into gimmy.boost_links(job,slot,scope) values((payload->>'id')::uuid,pos,item->'scope')
          on conflict(job,slot) do nothing;
        select * into strict link from gimmy.boost_links where job=(payload->>'id')::uuid and slot=pos;
        keys:=keys||jsonb_build_array(link.token);
      else
        keys:=keys||'[null]'::jsonb;
      end if;
      pos:=pos+1;
    end loop;
    return prepared||jsonb_build_object('keys',keys);
  end if;
  if action not in ('boost_context','boost_save') or action is null then return '{"error":"invalid"}'; end if;
  select * into link from gimmy.boost_links where token=(payload->>'key')::uuid and expires_at>now() for update;
  if not found then return '{"error":"expired"}'; end if;
  if link.job is not null then
    select l.* into child from gimmy.learners l join gimmy.result_jobs j on j.learner=l.id
      join gimmy.mail_preferences p on p.owner_id=l.owner_id and
        (case when j.is_practice then p.practice_token else p.result_token end)=j.consent
      join auth.users u on u.id=l.owner_id
      where j.id=link.job and j.state='accepted' and p.stop_token is not null and p.verified_at is not null
        and not coalesce(u.is_anonymous,false) and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      for update of l,p;
    if not found then return '{"error":"expired"}'; end if;
  elsif link.weekly_learner is not null then
    if link.weekly_job is null then
      select l.* into child from gimmy.learners l where l.id=link.weekly_learner
        and l.owner_id=(payload->>'owner')::uuid for update;
    else
      select l.* into child from gimmy.learners l
        join gimmy.mail_jobs j on j.owner_id=l.owner_id and j.id=link.weekly_job
        join gimmy.mail_preferences p on p.owner_id=j.owner_id and p.stop_token=j.consent
        join auth.users u on u.id=l.owner_id
        where l.id=link.weekly_learner and j.state='accepted' and p.verified_at is not null
          and not coalesce(u.is_anonymous,false) and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
        for update of l,p;
    end if;
    if not found then return '{"error":"expired"}'; end if;
  end if;
  if new_attempt is not null and link.last_attempt=new_attempt then
    return jsonb_build_object('receipt',link.receipt);
  end if;
  if action='boost_context' then
    if child.id is not null and payload->'opening'='true'::jsonb then
      -- Resolve only original footprint misses reachable through this link.
      -- Limit the evidence to the matching learner, subject, grade and skill.
      select jsonb_object_agg(ref->>'parent',jsonb_build_object(
        'topic',e.entry#>'{review,topic}','round',e.entry#>'{review,round}','index',e.entry#>'{review,index}',
        'trail',case when mem->'grade'=e.entry->'grade' and jsonb_typeof(mem->'trail')='array'
          then mem->'trail' else '[]'::jsonb end,
        'attempts',coalesce((select jsonb_agg(x.quiz) from (
          select jsonb_build_object('method',q->'footprint','marks',q->'marks','hinted',q->'hinted',
            'at',q->'answeredAt') as quiz
          from gimmy.events a cross join lateral (select a.entry->'mailQuiz' as q) m
          where a.learner=child.id and a.id like 'fp-%' and a.entry->>'task'='mail-quiz'
            and a.entry->'area'=e.entry->'area' and a.entry->'unit'=e.entry->'unit'
            and a.entry->'subject'=e.entry->'subject' and a.entry->'grade'=e.entry->'grade'
          order by a.revision desc,a.id desc limit 10
        ) x),'[]'::jsonb)
      )) into coaching
      from jsonb_array_elements(link.scope->'refs') ref
      join gimmy.events e on e.learner=child.id and e.id=left(ref->>'parent',-2)
      cross join lateral (select child.state->('gimmygo.learning.'||(e.entry->>'subject')||'.v1')
        ->'tutorMemory'->(e.entry#>>'{review,topic}') as mem) t
      where ref->>'parent' ~ '^fr-[a-f0-9-]{36}-0$' and ref->>'review' is null
        and e.entry->>'task'='footprint-review' and e.entry->'success'='false'::jsonb
        and link.scope->'unit'=e.entry->'mailUnit';
    end if;
    return jsonb_build_object('coaching',coalesce(coaching,'{}'::jsonb))||jsonb_build_object('sample',link.sample_events is not null,'scope',link.scope,'state',link.progress,
      'now',floor(extract(epoch from now())*1000),'rev',child.revision,'version',link.version,
      'events',coalesce(link.sample_events,(select jsonb_agg(e.entry order by e.revision,e.id)
        from gimmy.events e where e.learner=child.id and e.entry->>'kind' in ('exam','redo','drill')),'[]'::jsonb));
  end if;
  -- Concurrent use, reopening and a new device sync all require a fresh
  -- eligibility check. Never append a stale correction to another round.
  if link.version is distinct from (payload->>'version')::bigint or
    child.revision is distinct from (payload->>'rev')::bigint then return '{"error":"stale"}'; end if;
  if link.window_start<=now()-interval '1 minute' then
    link.window_start:=now();link.writes:=0;
  end if;
  if link.writes>=90 then return '{"error":"slow"}'; end if;
  if payload ? 'entry' then
    entry:=payload->'entry';
    if new_attempt is null or entry->>'kind' is distinct from 'drill' or entry->>'task' is distinct from 'similar'
      or entry->>'id' is distinct from ((entry->>'id')::uuid)::text or
      not exists(select from jsonb_array_elements(link.scope->'refs') r where r->>'parent'=entry->>'parent')
      then raise exception 'bad_boost'; end if;
    if link.weekly_learner is not null and (
      entry->'mailUnit' is distinct from link.scope->'unit' or
      (entry->>'time')::bigint is distinct from greatest((entry->>'time')::bigint,(link.scope->>'weeklyFrom')::bigint)
      or coalesce(entry#>>'{practice,coach,game}','') not in ('1','2')
    ) then raise exception 'bad_weekly_game'; end if;
    if link.sample_events is not null then
      link.sample_events:=link.sample_events||jsonb_build_array(entry);
    else
      update gimmy.learners set revision=revision+1,updated_at=now() where id=child.id returning * into child;
      insert into gimmy.events(learner,id,revision,entry) values(child.id,entry->>'id',child.revision,entry);
    end if;
  end if;
  update gimmy.boost_links set progress=payload->'state',version=version+1,
    sample_events=link.sample_events,window_start=link.window_start,writes=link.writes+1,
    last_attempt=coalesce(new_attempt,last_attempt),
    receipt=case when new_attempt is not null then payload->'receipt' else receipt end
    where token=link.token;
  return '{"ok":true}';
end $$;
revoke all on function gimmy.boost from public,anon,authenticated,service_role;
grant execute on function gimmy.boost to service_role;

create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case
    when action in ('take_results','continue_context') then gimmy.with_recall(action,payload)
    when action in ('prepare_results','continue_save') then gimmy.continue_steps(action,payload)
    when action in ('boost_context','boost_save','issue_weekly_games') then gimmy.boost(action,payload)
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
