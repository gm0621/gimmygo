begin;
-- Separate link from the parent's feedback token and its mutable exercise.
-- Both expire and are removed with the original mail card.
alter table gimmy.mail_cards add column step_token uuid unique, add column step_lesson jsonb;

create function gimmy.step_mail(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  response jsonb:='{"keys":[]}';
  step_keys jsonb:='[]';
  item jsonb;
  issued jsonb;
  launch uuid;
  kid uuid;
  lesson jsonb;
  monday date;
  revision_no bigint;
  entries jsonb;
  first_id text;
begin
  if action='issue_cards' then
    if jsonb_array_length(payload->'cards')>0 then
      response:=gimmy.mail_response('issue_cards',payload);
    end if;
    if jsonb_array_length(payload->'steps')>0 then
      -- The original issuer checks consent, job status and learner ownership.
      issued:=gimmy.mail_response('issue_cards',jsonb_build_object('job',payload->'job','cards',(
        select jsonb_agg(jsonb_build_object('child',v->'child','unit',v->'lesson'->'unit','title',v->'title') order by n)
        from jsonb_array_elements(payload->'steps') with ordinality as t(v,n))));
      for item in select value from jsonb_array_elements(payload->'steps') loop
        update gimmy.mail_cards c set step_token=coalesce(c.step_token,gen_random_uuid()),step_lesson=item->'lesson'
          where c.token=(issued->'keys'->>jsonb_array_length(step_keys))::uuid
            and c.job=(payload->>'job')::uuid and c.learner=(item->>'child')::uuid and c.unit=item->'lesson'->>'unit'
          returning c.step_token into strict launch;
        step_keys:=step_keys||jsonb_build_array(launch);
      end loop;
    end if;
    return response||jsonb_build_object('stepKeys',step_keys);
  end if;
  if action not in ('step_context','step_save') then raise exception 'invalid_step_action'; end if;
  if payload ? 'key' then
    select c.learner,c.step_lesson,j.monday into kid,lesson,monday
      from gimmy.mail_cards c
      join gimmy.mail_jobs j on j.id=c.job and j.state='accepted'
      join gimmy.learners l on l.id=c.learner and l.owner_id=j.owner_id
      join gimmy.mail_preferences p on p.owner_id=j.owner_id and p.stop_token=j.consent
      join auth.users u on u.id=j.owner_id
      where c.step_token=(payload->>'key')::uuid and c.expires_at>now()
        and p.verified_at is not null and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      for update of l,p;
  else
    -- The worker derives owner from a verified Supabase session, never input.
    lesson:=payload->'lesson';
    select l.id into kid from gimmy.learners l
      where l.id=(payload->>'child')::uuid and l.owner_id=(payload->>'owner')::uuid
        and l.state->('gimmygo.learning.'||(lesson->>'subject')||'.v1')
          ->'tutorMemory'->(lesson->>'id')->'grade'=lesson->'grade'
      for update;
  end if;
  if kid is null or lesson is null then return '{"error":"expired"}'; end if;
  if action='step_context' then
    return jsonb_build_object('lesson',lesson,'monday',monday,'now',floor(extract(epoch from clock_timestamp())*1000));
  end if;
  if payload->'lesson' is distinct from lesson then return '{"error":"changed"}'; end if;
  -- Only the worker submits its reconstructed, graded activity and zero to two
  -- wrong-book entries. The learner row lock also serializes device sync.
  entries:=payload->'entries';
  first_id:=entries->0->>'id';
  if first_id is null or first_id !~ '^fp-[a-f0-9-]{36}$' or jsonb_array_length(entries) not between 1 and 3
    or entries->0->>'task' is distinct from 'mail-quiz' then raise exception 'invalid_step_result'; end if;
  if exists(select from gimmy.events where learner=kid and id=first_id) then return '{"saved":true}'; end if;
  if (select count(*) from gimmy.events where learner=kid and id like 'fp-%'
        and entry->>'task'='mail-quiz' and (entry->'mailQuiz'->>'answeredAt')::numeric>
        extract(epoch from now()-interval '1 minute')*1000)>=12 then return '{"error":"slow"}'; end if;
  update gimmy.learners set revision=revision+1,updated_at=now() where id=kid returning revision into revision_no;
  insert into gimmy.events(learner,id,revision,entry)
    select kid,e->>'id',revision_no,e from jsonb_array_elements(entries) e;
  return '{"saved":true}';
end $$;
revoke all on function gimmy.step_mail from public,anon,authenticated,service_role;
grant execute on function gimmy.step_mail to service_role;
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
    when action in ('issue_cards','step_context','step_save') then gimmy.step_mail(action,payload)
    when action='card_response' then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
notify pgrst, 'reload schema';
commit;
