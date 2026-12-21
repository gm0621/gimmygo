begin;
-- Each random link grants write access to one card only. An isolated sample
-- has no job or learner and can only store its choice in this table.
create table gimmy.mail_cards (
  token uuid primary key default gen_random_uuid(),
  job uuid references gimmy.mail_jobs(id) on delete cascade,
  learner uuid references gimmy.learners(id) on delete cascade,
  unit text not null check (unit ~ '^(english|math)[.][1-7][.]([12][.][a-z]{1,12}[.]|story[.]|daily[.])[a-zA-Z0-9._-]{1,48}$'),
  topic jsonb,
  expires_at timestamptz not null,
  sample_level text check (sample_level in ('mastered','support','retry')),
  check ((job is null and learner is null and topic is null) or
         (job is not null and learner is not null and sample_level is null)),
  unique(job,learner,unit)
);
create index mail_cards_expiry on gimmy.mail_cards(expires_at);
alter table gimmy.mail_cards enable row level security;
revoke all on gimmy.mail_cards from public,anon,authenticated,service_role;

create function gimmy.mail_response(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  batch gimmy.mail_jobs;
  card gimmy.mail_cards;
  selected text := payload->>'level';
  item jsonb;
  issued jsonb := '[]';
  cutoff timestamptz;
  identifier text;
  profile uuid;
  capability uuid;
begin
  if action='issue_cards' then
    -- Only the mail worker can request links for the cards it just rendered.
    select j.* into batch from gimmy.mail_jobs j
      join gimmy.mail_preferences p on p.owner_id=j.owner_id and j.consent=p.stop_token
      join auth.users u on u.id=p.owner_id
      where j.id=(payload->>'job')::uuid and j.state='sending' and j.ticket_hash is null
        and p.verified_at is not null and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      for update of j;
    if not found or jsonb_typeof(payload->'cards') is distinct from 'array' or
       jsonb_array_length(payload->'cards') not between 1 and 24 then raise exception 'invalid_job'; end if;
    cutoff:=((batch.monday+13)+time '20:00') at time zone 'Asia/Taipei';
    if now()>=cutoff then raise exception 'expired'; end if;
    delete from gimmy.mail_cards where expires_at<=now();
    for item in select * from jsonb_array_elements(payload->'cards') loop
      profile:=(item->>'child')::uuid;
      identifier:=item->>'unit';
      if not exists(select from gimmy.learners where id=profile and owner_id=batch.owner_id and created_at<=batch.cutoff)
        or coalesce(char_length(item->>'title'),0) not between 1 and 96 then raise exception 'invalid_card'; end if;
      -- Stable URLs on delivery retries. Topic labels come from the worker,
      -- never from a click, for follow-ups beyond the activity history window.
      insert into gimmy.mail_cards(job,learner,unit,expires_at,topic)
        values(batch.id,profile,identifier,cutoff,jsonb_build_object(
          'subject',split_part(identifier,'.',1),'grade',split_part(identifier,'.',2)::int,
          'term',case when split_part(identifier,'.',3) in ('1','2') then split_part(identifier,'.',3)::int else 0 end,
          'publisher',split_part(identifier,'.',4),'title',item->>'title'))
        on conflict(job,learner,unit) do update set expires_at=excluded.expires_at returning token into capability;
      issued:=issued||jsonb_build_array(capability);
    end loop;
    return jsonb_build_object('keys',issued);
  end if;
  if action is distinct from 'card_response' or coalesce(selected,'') not in ('mastered','support','retry')
     then return '{"error":"invalid"}'; end if;
  select * into card from gimmy.mail_cards where token=(payload->>'key')::uuid and expires_at>now() for update;
  if not found then return '{"error":"expired"}'; end if;
  if card.job is null then
    update gimmy.mail_cards set sample_level=selected where token=card.token;
    return '{"saved":true,"sample":true}';
  end if;
  -- Recheck ownership and consent on every click, including after resubscription.
  select j.* into batch from gimmy.mail_jobs j
    join gimmy.learners l on l.id=card.learner and l.owner_id=j.owner_id
    join gimmy.mail_preferences p on p.owner_id=j.owner_id and p.stop_token=j.consent
    join auth.users u on u.id=p.owner_id
    where j.id=card.job and j.state='accepted' and p.verified_at is not null
      and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
      and now()<(((j.monday+13)+time '20:00') at time zone 'Asia/Taipei')
    for update of l,p;
  if not found then return '{"error":"expired"}'; end if;
  insert into gimmy.coaching(learner,week_start,unit,level,topic)
    values(card.learner,batch.monday,card.unit,selected,card.topic)
    on conflict(learner,week_start,unit) do update set level=excluded.level,updated_at=now(),topic=excluded.topic
    where gimmy.coaching.level is distinct from excluded.level;
  return '{"saved":true}';
end $$;
revoke all on function gimmy.mail_response from public,anon,authenticated,service_role;
grant execute on function gimmy.mail_response to service_role;
create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case when action in ('issue_cards','card_response') then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
notify pgrst, 'reload schema';
commit;
