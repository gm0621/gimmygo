begin;
-- Reuse the scoped practice link and its existing authorization, version,
-- idempotency and expiry checks. Teaching history stays inside the worker.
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
  end if;
  if new_attempt is not null and link.last_attempt=new_attempt then
    return jsonb_build_object('receipt',link.receipt);
  end if;
  if action='boost_context' then
    if link.job is not null and payload->'opening'='true'::jsonb then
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
    return jsonb_build_object('coaching',coalesce(coaching,'{}'::jsonb))||jsonb_build_object('sample',link.job is null,'scope',link.scope,'state',link.progress,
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
    if link.job is null then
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

commit;
