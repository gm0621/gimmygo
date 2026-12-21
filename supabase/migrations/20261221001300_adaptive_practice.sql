begin;
-- Both types of results share the scoped practice engine, but require
-- their own original, still-active consent. Slots include mastered units.
create or replace function gimmy.boost(action text,payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  link gimmy.boost_links;
  child gimmy.learners;
  prepared jsonb;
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
    return jsonb_build_object('sample',link.job is null,'scope',link.scope,'state',link.progress,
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

-- Pair the existing per-question hint flags with the three prompts that
-- the weekly exercise actually graded, in the same order as the answers.
create or replace function gimmy.mail_practice(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  c gimmy.mail_cards;
  j gimmy.mail_jobs;
  form jsonb;
  attempt_id uuid;
  summary jsonb;
  pieces text[];
  mark boolean;
  marks jsonb := '[]';
  score int := 0;
  hints int := 0;
  stamp bigint;
  entry_id text := gen_random_uuid()::text;
  rev bigint;
  previous jsonb;
  base jsonb;
  batch jsonb;
  origin jsonb;
  missing jsonb := '[]';
  prompts jsonb := '[]';
  source_id text;
  question jsonb;
  note_ids jsonb := '[null,null]';
  note_key text;
  correct int;
  picked int;
  width int;
  round_no int;
  q_index int;
  length int;
  answered bigint := floor(extract(epoch from clock_timestamp())*1000);
begin
  select * into c from gimmy.mail_cards where token=(payload->>'key')::uuid
    and expires_at>now() for update;
  if not found then return '{"error":"expired"}'; end if;
  if c.job is not null then
    select job.* into j from gimmy.mail_jobs job
      join gimmy.learners l on l.id=c.learner and l.owner_id=job.owner_id
      join gimmy.mail_preferences p on p.owner_id=job.owner_id and p.stop_token=job.consent
      join auth.users u on u.id=p.owner_id
      where job.id=c.job and job.state='accepted' and p.verified_at is not null
        and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
        and now()<(((job.monday+13)+time '20:00') at time zone 'Asia/Taipei')
      for update of l,p;
    if not found then return '{"error":"expired"}'; end if;
  end if;
  if action='prepare_quiz' then
    form:=payload->'form';
    if coalesce(form->>'mode','') not in ('stretch','model','check','clue') or
      jsonb_array_length(form->'correct') is distinct from 2 or jsonb_array_length(form->'sizes') is distinct from 2
      then raise exception 'invalid_form'; end if;
    for i in 0..1 loop
      if coalesce(form->'sizes'->>i,'') !~ '^[23]$' or coalesce(form->'correct'->>i,'') !~ '^[012]$' or
         (form->'correct'->>i)::int >= (form->'sizes'->>i)::int then raise exception 'invalid_form'; end if;
    end loop;
    if c.exercise->'form' is distinct from form then
      update gimmy.mail_cards set exercise=jsonb_build_object('id',gen_random_uuid(),'form',form)
        where token=c.token returning exercise into c.exercise;
    end if;
    return jsonb_build_object('id',c.exercise->>'id');
  end if;
  if action not in ('finish_quiz','record_miss','finish_set') or action is null then return '{"error":"invalid"}'; end if;
  attempt_id:=(payload->>'attempt')::uuid;
  if attempt_id is null then return '{"error":"invalid"}'; end if;
  select result into previous from gimmy.mail_runs where card=c.token and attempt=attempt_id;
  -- A checkpoint races the final answer on fast devices. Completing or
  -- replaying it must never create a second note or a second quiz score.
  if previous is not null then
    if previous->>'pending' is distinct from 'true' or action='record_miss' then
      return jsonb_build_object('saved',true,'sample',c.job is null);
    end if;
    if action<>'finish_quiz' or previous->>'exercise' is distinct from payload->>'exercise'
      or previous->'choice' is distinct from payload->'choices'->0 then return '{"error":"changed"}'; end if;
    note_ids:=previous->'notes';
  elsif (select count(*) from gimmy.mail_runs where card=c.token and submitted_at>now()-interval '1 minute')>=12 then
    return '{"error":"slow"}';
  end if;
  if c.exercise is null or c.exercise->>'id' is distinct from payload->>'exercise' then
    return '{"error":"changed"}';
  end if;
  pieces:=string_to_array(c.unit,'.');
  stamp:=greatest(answered,floor(extract(epoch from ((j.monday+7)::timestamp at time zone 'Asia/Taipei'))*1000)::bigint);
  base:=jsonb_build_object('time',stamp,'answeredAt',answered,'kind','drill','mailUnit',c.unit,
    'subject',pieces[1],'grade',pieces[2]::int,
    'term',case when pieces[3] in ('1','2') then pieces[3]::int else 0 end,
    'publisher',case when pieces[3] in ('1','2') then pieces[4] else '' end);
  form:=c.exercise->'form';
  length:=case action when 'record_miss' then 1 when 'finish_set' then 3 else 2 end;
  if jsonb_array_length(payload->'choices') is distinct from length or
     jsonb_array_length(payload->'hints') is distinct from length then return '{"error":"invalid"}'; end if;
  if action='finish_set' then
    if coalesce(payload->>'index','') !~ '^[01]$' or coalesce(payload->>'round','') !~ '^[0-9]{1,4}$'
      then return '{"error":"invalid"}'; end if;
    q_index:=(payload->>'index')::int;
    round_no:=(payload->>'round')::int;
    select result into origin from gimmy.mail_runs where card=c.token and attempt=(payload->>'parent')::uuid;
    source_id:=origin->'notes'->>q_index;
    batch:=form->'pools'->q_index;
    if source_id is null or origin->>'exercise' is distinct from c.exercise->>'id'
      or origin->'marks'->q_index is distinct from 'false'::jsonb or origin ? 'pending'
      or coalesce(jsonb_array_length(batch),0)<3 then return '{"error":"changed"}'; end if;
    if c.job is not null then
      select entry->>'key' into note_key from gimmy.events
        where learner=c.learner and id=source_id and entry->>'task'='mail-miss';
      if note_key is null then return '{"error":"changed"}'; end if;
    end if;
  end if;
  for i in 0..length-1 loop
    if action='finish_set' then
      question:=batch->((round_no*3+i)%jsonb_array_length(batch));
      prompts:=prompts||jsonb_build_array(question->>'prompt');
      correct:=(question->>'correct')::int;
      width:=jsonb_array_length(question->'choices');
    else
      question:=form->'questions'->i;
      correct:=(form->'correct'->>i)::int;
      width:=(form->'sizes'->>i)::int;
    end if;
    if coalesce(payload->'choices'->>i,'') !~ '^[012]$' or width not in (2,3) or correct is null or
      (payload->'choices'->>i)::int>=width or jsonb_typeof(payload->'hints'->i) is distinct from 'boolean'
      then return '{"error":"invalid"}'; end if;
    picked:=(payload->'choices'->>i)::int;
    mark:=correct=picked;
    marks:=marks||jsonb_build_array(mark);
    if mark then score:=score+1; end if;
    if (payload->'hints'->>i)::boolean then hints:=hints+1; end if;
    if not mark and action='finish_set' then
      missing:=missing||jsonb_build_array(jsonb_build_object('prompt',question->>'prompt',
        'answer',question->'choices'->>correct,'selected',question->'choices'->>picked,'reason',question->>'reason'));
    end if;
  end loop;
  if action='record_miss' and (score<>0 or form->'questions'->0 is null) then return '{"error":"invalid"}'; end if;
  if c.job is not null then
    update gimmy.learners set revision=revision+1,updated_at=now() where id=c.learner returning revision into rev;
  end if;
  if action<>'finish_set' then
    for i in 0..length-1 loop
      question:=form->'questions'->i;
      if marks->i='true'::jsonb or note_ids->>i is not null or question is null then continue; end if;
      source_id:=gen_random_uuid()::text;
      note_ids:=jsonb_set(note_ids,array[i::text],to_jsonb(source_id));
      if c.job is null then continue; end if;
      correct:=(form->'correct'->>i)::int;
      picked:=(payload->'choices'->>i)::int;
      note_key:='mail:'||c.unit||':'||(question->>'prompt')||':'||(question->'choices'->>correct);
      insert into gimmy.events(learner,id,revision,entry) values(c.learner,source_id,rev,base||jsonb_build_object(
        'id',source_id,'task','mail-miss','key',note_key,'success',false,
        'item',jsonb_build_object('key',note_key,'number',i+1,'title',c.topic->>'title',
          'skill',case when pieces[3] in ('story','daily') then array_to_string(pieces[4:],'.') else array_to_string(pieces[5:],'.') end,
          'prompt',question->>'prompt','voice',question->>'voice','choices',question->'choices',
          'answer',question->'choices'->>correct,'selected',question->'choices'->>picked,'reason',question->>'reason')));
    end loop;
  end if;
  summary:=jsonb_build_object('mode',form->>'mode','right',score,'marks',marks,'hints',hints,
    'hinted',payload->'hints','answeredAt',answered);
  if action='record_miss' then summary:=summary||jsonb_build_object('pending',true,'choice',payload->'choices'->0); end if;
  if action='finish_set' then
    summary:=summary||jsonb_build_object('success',score=3 and hints=0,'mistakes',missing,'prompts',prompts,'parent',source_id);
    if c.job is not null then
      insert into gimmy.events(learner,id,revision,entry) values(c.learner,entry_id,rev,base||jsonb_build_object(
        'id',entry_id,'task','similar','key',note_key,'parent',source_id,'success',score=3 and hints=0,'practice',summary));
    end if;
  end if;
  insert into gimmy.mail_runs(card,attempt,result) values(c.token,attempt_id,summary||
    jsonb_build_object('exercise',c.exercise->>'id','notes',note_ids))
    on conflict(card,attempt) do update set result=excluded.result,submitted_at=now();
  if c.job is null or action<>'finish_quiz' then return jsonb_build_object('saved',true,'sample',c.job is null); end if;

  insert into gimmy.events(learner,id,revision,entry) values(c.learner,entry_id,rev,jsonb_build_object(
    'id',entry_id,'time',stamp,'kind','activity','task','mail-quiz','mailQuiz',summary,
    'subject',pieces[1],'grade',pieces[2]::int,'title',c.topic->>'title',
    'area',case when pieces[3] in ('story','daily') then pieces[3] when pieces[4]='free' then 'school' else 'book' end,
    'unit',case when pieces[3] in ('story','daily') then array_to_string(pieces[4:],'.') else array_to_string(pieces[5:],'.') end,
    'term',case when pieces[3] in ('1','2') then pieces[3]::int else 0 end,
    'publisher',case when pieces[3] in ('1','2') then pieces[4] else '' end,
    'helped',(score<2 or hints>0)));
  return '{"saved":true,"sample":false}';
end $$;
revoke all on function gimmy.mail_practice from public,anon,authenticated,service_role;
grant execute on function gimmy.mail_practice to service_role;
commit;
