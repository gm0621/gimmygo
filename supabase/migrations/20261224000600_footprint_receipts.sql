begin;
-- The original handlers authenticate the scoped key / one-use ticket and
-- check current consent first. Only then supplement their private context.
create or replace function gimmy.with_recall(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  response jsonb;
  kid uuid;
  missed jsonb;
  earned jsonb;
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
      -- A final answer just before link expiry can reach this worker
      -- after expiry. Recover only this job's immutable anchors, never
      -- the ability to open the sheet or submit another answer.
      if jsonb_array_length(response->'anchors')=0 and
        exists(select from jsonb_array_elements_text(response->'ids') i where i like 'fr-%') then
        select jsonb_agg(t->>'anchor') into earned from gimmy.result_jobs r
          join gimmy.review_sheets s on s.job=r.group_id and s.learner=r.learner
          join gimmy.review_jobs j on j.id=s.job and j.state='accepted'
          join gimmy.learners l on l.id=r.learner and l.owner_id=j.owner_id
          cross join lateral jsonb_array_elements(s.targets) t
          where r.id=(response->>'id')::uuid and r.lease=(response->>'lease')::uuid
            and r.learner=kid and s.expires_at<=now();
        if earned is not null then response:=jsonb_set(response,'{anchors}',earned); end if;
      end if;
      if exists(select from jsonb_array_elements_text(response->'anchors') a where a like 'foot:%') then
        return response||jsonb_build_object('recall',jsonb_build_object(
          'remindersEnabled',exists(select from gimmy.learners l join gimmy.mail_preferences p on p.owner_id=l.owner_id
            where l.id=kid and p.reminder_token is not null),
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

commit;
