begin;
-- A card binds its current two questions to the issuing lesson. Answer keys
-- are issued by the worker, never supplied by a browser when grading.
alter table gimmy.mail_cards add column exercise jsonb;
create table gimmy.mail_runs(
  card uuid not null references gimmy.mail_cards(token) on delete cascade,
  attempt uuid not null,
  submitted_at timestamptz not null default now(),
  result jsonb not null,
  primary key(card,attempt)
);
alter table gimmy.mail_runs enable row level security;
revoke all on gimmy.mail_runs from public,anon,authenticated,service_role;

create function gimmy.mail_practice(action text,payload jsonb)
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
  if action is distinct from 'finish_quiz' then return '{"error":"invalid"}'; end if;
  attempt_id:=(payload->>'attempt')::uuid;
  if attempt_id is null then return '{"error":"invalid"}'; end if;
  -- Retrying after a lost response may not count the same attempt twice.
  if exists(select from gimmy.mail_runs where card=c.token and attempt=attempt_id) then
    return jsonb_build_object('saved',true,'sample',c.job is null);
  end if;
  if c.exercise is null or c.exercise->>'id' is distinct from payload->>'exercise' then
    return '{"error":"changed"}';
  end if;
  -- A forwarded link must not allow a burst of automated submissions.
  if (select count(*) from gimmy.mail_runs where card=c.token and submitted_at>now()-interval '1 minute')>=12 then
    return '{"error":"slow"}';
  end if;
  form:=c.exercise->'form';
  if jsonb_array_length(payload->'choices') is distinct from 2 or
     jsonb_array_length(payload->'hints') is distinct from 2 then return '{"error":"invalid"}'; end if;
  for i in 0..1 loop
    if coalesce(payload->'choices'->>i,'') !~ '^[012]$' or
       (payload->'choices'->>i)::int >= (form->'sizes'->>i)::int or
       jsonb_typeof(payload->'hints'->i) is distinct from 'boolean' then return '{"error":"invalid"}'; end if;
    mark:=(form->'correct'->>i)=(payload->'choices'->>i);
    marks:=marks||jsonb_build_array(mark);
    if mark then score:=score+1; end if;
    if (payload->'hints'->>i)::boolean then hints:=hints+1; end if;
  end loop;
  summary:=jsonb_build_object('mode',form->>'mode','right',score,'marks',marks,'hints',hints,
    'hinted',payload->'hints','answeredAt',floor(extract(epoch from now())*1000));
  insert into gimmy.mail_runs(card,attempt,result) values(c.token,attempt_id,summary);
  if c.job is null then return '{"saved":true,"sample":true}'; end if;

  -- A Sunday evening click belongs to the next report, even before Monday.
  -- Keep its actual submission time in the result. Use a normal sync revision.
  stamp:=floor(extract(epoch from greatest(now(),((j.monday+7)::timestamp at time zone 'Asia/Taipei')))*1000);
  pieces:=string_to_array(c.unit,'.');
  update gimmy.learners set revision=revision+1,updated_at=now() where id=c.learner returning revision into rev;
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
create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case when action in ('prepare_quiz','finish_quiz') then gimmy.mail_practice(action,payload)
    when action='save_and_preview' then gimmy.save_and_preview(payload)
    when action in ('issue_cards','card_response') then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
notify pgrst, 'reload schema';
commit;
