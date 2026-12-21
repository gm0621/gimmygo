begin;

-- A vote belongs to the Monday of the report the parent opened. Keep it
-- separate from sync events, exam results and the paired device's snapshot.
create table gimmy.coaching (
  learner uuid not null references gimmy.learners(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start)=1),
  unit text not null check (unit ~ '^(english|math)[.][1-7][.]([12][.][a-z]{1,12}[.]|story[.]|daily[.])[a-zA-Z0-9._-]{1,48}$'),
  level text not null check (level in ('mastered','support','retry')),
  updated_at timestamptz not null default now(),
  -- Only a lesson label is needed when activity history falls outside the mail window.
  topic jsonb,
  primary key(learner,week_start,unit)
);
alter table gimmy.coaching enable row level security;
revoke all on gimmy.coaching from public,anon,authenticated,service_role;

create function gimmy.feedback_list(kid uuid, cutoff timestamptz default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object('week',c.week_start,'unit',c.unit,'level',c.level,
    'updated',floor(extract(epoch from c.updated_at)*1000),'topic',c.topic) order by c.week_start,c.unit),'[]'::jsonb)
    from gimmy.coaching c where c.learner=kid and (cutoff is null or
      (c.updated_at<=cutoff and c.week_start=date_trunc('week',cutoff at time zone 'Asia/Taipei')::date-7))
$$;
revoke all on function gimmy.feedback_list from public,anon,authenticated,service_role;

create function gimmy.coach_parent(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  kid uuid := (payload->>'child')::uuid;
  selected text := payload->>'unit';
  monday date;
  local_now timestamp := now() at time zone 'Asia/Taipei';
  lesson jsonb;
  snapshot jsonb;
begin
  if action='view' then
    -- Reuse the original owner check. Do not add feedback to gimmy.snapshot.
    snapshot:=gimmy.parent('view',payload);
    return snapshot||jsonb_build_object('feedback',gimmy.feedback_list(kid));
  end if;
  if auth.uid() is null or coalesce(auth.jwt()->>'email','')='' or auth.jwt()->>'is_anonymous'='true' then
    raise exception 'login_required' using errcode='42501';
  end if;
  perform 1 from gimmy.learners where id=kid and owner_id=auth.uid() for update;
  if not found then raise exception 'not_allowed' using errcode='42501'; end if;
  if coalesce(payload->>'week','') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' or
    char_length(coalesce(selected,'')) not between 1 and 80 then raise exception 'invalid_feedback'; end if;
  monday:=(payload->>'week')::date;
  if extract(isodow from monday)<>1 or monday>local_now::date or
    local_now>=(monday+13)+time '20:00' then raise exception 'feedback_closed'; end if;

  if action='clear_feedback' then
    delete from gimmy.coaching where learner=kid and week_start=monday and unit=selected;
  elsif action='feedback' then
    if coalesce(payload->>'level','') not in ('mastered','support','retry') then raise exception 'invalid_feedback'; end if;
    -- Only accept units from this learner. No free text, answers or client time.
    select case when entry->>'kind'='activity' then jsonb_build_object('title',entry->>'title',
      'subject',entry->>'subject','grade',entry->'grade','term',entry->'term','publisher',entry->>'publisher') end
      into lesson from gimmy.events e
      where e.learner=kid and (entry->>'time')::numeric < extract(epoch from
        ((monday+7)::timestamp at time zone 'Asia/Taipei'))*1000
        and coalesce(entry->>'legacy','false')<>'true'
        and selected like (entry->>'subject')||'.'||(entry->>'grade')||'.%'
        and case when entry->>'kind'='activity' then
          selected=concat_ws('.',entry->>'subject',entry->>'grade',
            case when entry->>'area' in ('book','school') then (entry->>'term')||'.'||(entry->>'publisher')
                 when entry->>'area'='daily' then 'daily' else 'story' end,entry->>'unit')
          when entry->>'kind' in ('exam','redo') and jsonb_typeof(entry->'units')='array' then
            exists(select 1 from jsonb_array_elements(entry->'units') u where
              selected=concat_ws('.',entry->>'subject',entry->>'grade',entry->>'term',entry->>'publisher',u->>'skill'))
          else false end
      order by e.revision desc,e.id limit 1;
    if not found then raise exception 'invalid_feedback'; end if;
    insert into gimmy.coaching(learner,week_start,unit,level,topic)
      values(kid,monday,selected,payload->>'level',lesson)
      on conflict(learner,week_start,unit) do update set level=excluded.level,updated_at=now(),topic=excluded.topic;
  else raise exception 'unknown_action';
  end if;
  return jsonb_build_object('feedback',gimmy.feedback_list(kid));
end $$;
revoke all on function gimmy.coach_parent from public,anon,authenticated,service_role;
grant execute on function gimmy.coach_parent to authenticated;
create or replace function public.gimmy_parent(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case when action in ('view','feedback','clear_feedback') then gimmy.coach_parent(action,payload)
    else gimmy.parent(action,payload) end
$$;

-- Add the preceding report's votes only to jobs claimed with a valid ticket.
create function gimmy.coach_mail(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  result jsonb := gimmy.mail_admin(action,payload);
  cutoff timestamptz;
begin
  if action='take' and result ? 'children' then
    cutoff:=to_timestamp((result->>'now')::double precision/1000);
    result:=jsonb_set(result,'{children}',(select jsonb_agg(c||jsonb_build_object('feedback',
      gimmy.feedback_list((c->>'id')::uuid,cutoff)) order by n)
      from jsonb_array_elements(result->'children') with ordinality as t(c,n)));
  end if;
  return result;
end $$;
revoke all on function gimmy.coach_mail from public,anon,authenticated,service_role;
grant execute on function gimmy.coach_mail to service_role;
create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$select gimmy.coach_mail(action,payload)$$;
notify pgrst, 'reload schema';
commit;
