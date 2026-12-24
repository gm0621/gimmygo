begin;

-- Each continuation is tied to one accepted result job and one concept.
-- The existing eight-day job cleanup cascades after the link's lifetime.
create table gimmy.step_links(
  token uuid primary key default gen_random_uuid(),
  job uuid not null references gimmy.result_jobs(id) on delete cascade,
  slot int not null,
  scope jsonb not null,
  expires_at timestamptz not null default now()+interval '7 days',
  unique(job,slot)
);
alter table gimmy.step_links enable row level security;
revoke all on gimmy.step_links from public,anon,authenticated,service_role;

create function gimmy.continue_steps(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  ready jsonb;
  item jsonb;
  link gimmy.step_links;
  keys jsonb:='[]';
  pos int:=0;
  kid uuid;
  rev bigint;
  since_ms bigint;
  history jsonb;
  entries jsonb;
  first_id text;
  saved_at bigint;
begin
  if action='prepare_results' then
    if not exists(select from gimmy.result_jobs where id=(payload->>'id')::uuid and is_step)
      then return gimmy.boost(action,payload); end if;
    ready:=gimmy.results(action,payload);
    if ready->'summary' is null then return ready; end if;
    for item in select value from jsonb_array_elements(ready#>'{summary,topics}') loop
      if item->>'state'='help' and item ? 'scope' then
        insert into gimmy.step_links(job,slot,scope)
          values((payload->>'id')::uuid,pos,item->'scope') on conflict (job,slot) do nothing;
        select * into strict link from gimmy.step_links where job=(payload->>'id')::uuid and slot=pos;
        keys:=keys||jsonb_build_array(link.token);
      else
        keys:=keys||'[null]'::jsonb;
      end if;
      pos:=pos+1;
    end loop;
    return ready||jsonb_build_object('keys',keys);
  end if;
  if action is null or action not in ('continue_context','continue_save') then raise exception 'invalid_step_action'; end if;
  select * into link from gimmy.step_links where token=(payload->>'key')::uuid and expires_at>now();
  if not found then return '{"error":"expired"}'; end if;
  -- Recheck the original consent, verified parent address and child for
  -- every open and submission, including retries after an interrupted save.
  select l.id,l.revision,floor(extract(epoch from p.step_result_since)*1000) into kid,rev,since_ms
    from gimmy.result_jobs j join gimmy.learners l on l.id=j.learner
    join gimmy.mail_preferences p on p.owner_id=l.owner_id and p.step_result_token=j.consent
    join auth.users u on u.id=p.owner_id
    where j.id=link.job and j.is_step and j.state='accepted'
      and p.verified_at is not null and p.stop_token is not null and p.step_result_since is not null
      and p.email_hash=sha256(convert_to(lower(u.email),'UTF8')) and not coalesce(u.is_anonymous,false)
    for update of l,p;
  if not found then return '{"error":"expired"}'; end if;
  if payload ? 'attempt' then first_id:='fp-'||((payload->>'attempt')::uuid)::text; end if;

  if action='continue_context' then
    -- Return only scoring metadata from the current concept to the worker.
    -- Do not use a caller-specified learner, period, unit or question bank.
    select coalesce(jsonb_agg(record order by at_ms,revision,id),'[]'::jsonb),
      max(stamp) filter(where id=first_id) into history,saved_at from (
      select e.id,e.revision,(q->>'answeredAt')::numeric as at_ms,
        case when e.id=first_id and jsonb_typeof(e.entry->'time')='number' then (e.entry->>'time')::numeric end as stamp,
        jsonb_build_object('id',e.id,'kind','activity','task','mail-quiz',
          'subject',e.entry->'subject','grade',e.entry->'grade','unit',e.entry->'unit','area',e.entry->'area',
          'term',e.entry->'term','publisher',e.entry->'publisher','mailQuiz',jsonb_build_object(
            'answeredAt',q->'answeredAt','footprint',q->'footprint','right',q->'right','hints',q->'hints',
            'marks',q->'marks','hinted',q->'hinted','round',q->'round','swap',q->'swap')) as record
      from gimmy.events e cross join lateral (select e.entry->'mailQuiz' as q) m
      where e.learner=kid and e.id ~ '^fp-[a-f0-9-]{36}$'
        and e.entry->>'kind'='activity' and e.entry->>'task'='mail-quiz'
        and e.entry->'subject'=link.scope->'subject' and e.entry->'grade'=link.scope->'grade'
        and (case e.entry->>'area'
          when 'book' then 'b'||(e.entry->>'grade')||'.'||(e.entry->>'unit')
          when 'school' then 's'||(e.entry->>'unit')
          when 'story' then 'r'||(e.entry->>'unit')
          when 'daily' then 'd'||(e.entry->>'grade') end)=link.scope->>'id'
        and case when jsonb_typeof(q->'answeredAt')='number' then
          (q->>'answeredAt')::numeric between greatest(since_ms,extract(epoch from now()-interval '30 days')*1000)
            and floor(extract(epoch from now()+interval '5 minutes')*1000) else false end
      order by at_ms desc,e.revision desc,e.id desc limit 20
    ) recent;
    return jsonb_build_object('scope',link.scope,'stepSince',since_ms,'rev',rev,'events',history,
      'now',floor(extract(epoch from clock_timestamp())*1000),'savedAt',saved_at);
  end if;
  entries:=payload->'entries';
  if first_id is null or entries->0->>'id' is distinct from first_id or jsonb_array_length(entries) not between 1 and 3
    or entries->0->>'task' is distinct from 'mail-quiz' or entries->0->>'kind' is distinct from 'activity'
    or entries->0->'subject' is distinct from link.scope->'subject'
    or entries->0->'grade' is distinct from link.scope->'grade'
    or payload->'scope' is distinct from link.scope then raise exception 'invalid_step_result'; end if;
  if exists(select from gimmy.events where learner=kid and id=first_id) then return '{"error":"stale"}'; end if;
  if rev is distinct from (payload->>'rev')::bigint then return '{"error":"stale"}'; end if;
  if (select count(*) from gimmy.events where learner=kid and id like 'fp-%'
      and entry->>'task'='mail-quiz' and case when jsonb_typeof(entry#>'{mailQuiz,answeredAt}')='number'
        then (entry#>>'{mailQuiz,answeredAt}')::numeric>extract(epoch from now()-interval '1 minute')*1000
        else false end)>=12 then return '{"error":"slow"}'; end if;
  update gimmy.learners set revision=revision+1,updated_at=now() where id=kid returning revision into rev;
  insert into gimmy.events(learner,id,revision,entry)
    select kid,e->>'id',rev,e from jsonb_array_elements(entries) e;
  return '{"saved":true}';
end $$;
revoke all on function gimmy.continue_steps from public,anon,authenticated,service_role;
grant execute on function gimmy.continue_steps to service_role;

create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case
    when action in ('prepare_results','continue_context','continue_save') then gimmy.continue_steps(action,payload)
    when action in ('boost_context','boost_save') then gimmy.boost(action,payload)
    when action in ('status','set_reminders','set_results','pause_results','set_practice_results','pause_practice_results','set_step_results','pause_step_results','take_results','settle_results')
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
