-- Mail is opt-in. Auth accepts unverified signups, so it is never the source of consent.
begin;
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

create table gimmy.mail_preferences (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  email_hash bytea not null,
  verified_at timestamptz,
  stop_token uuid unique,
  challenge bytea,
  expires_at timestamptz,
  failed_checks int not null default 0,
  last_code timestamptz,
  codes_today int not null default 0,
  last_test timestamptz,
  tests_today int not null default 0
);
create table gimmy.mail_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references gimmy.mail_preferences(owner_id) on delete cascade,
  consent uuid not null,
  purpose text not null check (purpose in ('weekly','test')),
  monday date not null,
  cutoff timestamptz not null,
  ticket_hash bytea,
  retry_at timestamptz not null default now(),
  attempts int not null default 0,
  state text not null default 'queued' check (state in ('queued','sending','accepted','failed','cancelled')),
  accepted_at timestamptz
);
create unique index mail_once on gimmy.mail_jobs(owner_id,monday) where purpose='weekly';
create index mail_ticket on gimmy.mail_jobs(ticket_hash) where ticket_hash is not null;
create index mail_recent on gimmy.mail_jobs(owner_id,cutoff desc);
alter table gimmy.mail_preferences enable row level security;
alter table gimmy.mail_jobs enable row level security;
revoke all on gimmy.mail_preferences,gimmy.mail_jobs from public,anon,authenticated;

-- Only the server can obtain a one-use ticket. Neither email addresses nor
-- privileged project credentials are placed in cron commands or HTTP queues.
create function gimmy.issue_weeklies(at_time timestamptz)
returns uuid language plpgsql security invoker set search_path='' as $$
declare
  local_time timestamp := at_time at time zone 'Asia/Taipei';
  boundary timestamptz := (local_time::date + time '20:00') at time zone 'Asia/Taipei';
  batch uuid := gen_random_uuid();
begin
  if extract(isodow from local_time)<>7 or at_time<boundary or at_time>=boundary+interval '3 hours' then return null; end if;
  insert into gimmy.mail_jobs(owner_id,consent,purpose,monday,cutoff)
  select p.owner_id,p.stop_token,'weekly',local_time::date-6,boundary
  from gimmy.mail_preferences p join auth.users u on u.id=p.owner_id
  where p.verified_at<=boundary and p.stop_token is not null
    and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'))
    and exists(select from gimmy.learners l where l.owner_id=p.owner_id)
  on conflict do nothing;
  update gimmy.mail_jobs set state='failed',ticket_hash=null
    where state in ('queued','sending') and (attempts>=3 and retry_at<=at_time or cutoff<boundary-interval '1 day');
  update gimmy.mail_jobs j set ticket_hash=sha256(convert_to(batch::text,'UTF8')),retry_at=at_time+interval '4 minutes'
    where j.id in (select id from gimmy.mail_jobs where purpose='weekly' and cutoff=boundary
      and state in ('queued','sending') and retry_at<=at_time and attempts<3
      order by attempts,id limit 8 for update skip locked);
  if found then return batch; end if;
  return null;
end $$;
revoke all on function gimmy.issue_weeklies from public, anon, authenticated, service_role;

create function gimmy.send_weeklies()
returns bigint language plpgsql security invoker set search_path='' as $$
declare
  batch uuid := gimmy.issue_weeklies(now());
begin
  if batch is null then return null; end if;
  return net.http_post(
    url:='https://eahzxmrtifkamcgeavpf.supabase.co/functions/v1/weekly-mail',
    headers:='{"Content-Type":"application/json"}'::jsonb,
    body:=jsonb_build_object('action','dispatch','ticket',batch),
    timeout_milliseconds:=90000);
end $$;
revoke all on function gimmy.send_weeklies from public, anon, authenticated, service_role;

-- Access is restricted to the Edge Function. Owner IDs are derived from a
-- validated Supabase Auth session there, never accepted from a browser.
create function gimmy.mail_admin(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  owner uuid;
  address text;
  fingerprint bytea;
  pref gimmy.mail_preferences;
  job gimmy.mail_jobs;
  ticket uuid;
  code text;
  today date := (now() at time zone 'Asia/Taipei')::date;
  children jsonb;
begin
  if action='unsubscribe' then
    update gimmy.mail_preferences set verified_at=null,stop_token=null,challenge=null,expires_at=null
      where stop_token=(payload->>'key')::uuid returning owner_id into owner;
    update gimmy.mail_jobs set state='cancelled',ticket_hash=null where owner_id=owner and state in ('queued','sending');
    return '{"ok":true}';
  elsif action='take' then
    select * into job from gimmy.mail_jobs where ticket_hash=sha256(convert_to(payload->>'ticket','UTF8'))
      and retry_at>now() and state in ('queued','sending') and attempts<3
      order by id limit 1 for update skip locked;
    if not found then return '{"empty":true}'; end if;
    select u.email,p.stop_token into address,ticket
    from gimmy.mail_preferences p join auth.users u on u.id=p.owner_id
    where p.owner_id=job.owner_id and p.verified_at is not null and p.stop_token=job.consent
      and p.email_hash=sha256(convert_to(lower(u.email),'UTF8'));
    if address is not null then
      select jsonb_agg(jsonb_build_object('id',l.id,'name',l.nickname,'events',
        coalesce((select jsonb_agg(e.entry order by e.revision,e.id) from gimmy.events e
          where e.learner=l.id and (e.entry->>'time')::numeric<=extract(epoch from job.cutoff)*1000
            and (e.entry->>'kind'<>'activity' or (e.entry->>'time')::numeric>=extract(epoch from
              ((job.monday-7)::timestamp at time zone 'Asia/Taipei'))*1000)
        ),'[]'::jsonb)) order by l.created_at)
        into children from gimmy.learners l where l.owner_id=job.owner_id and l.created_at<=job.cutoff;
    end if;
    if address is null or children is null then
      update gimmy.mail_jobs set state='cancelled',ticket_hash=null where id=job.id;
      return '{"skip":true}';
    end if;
    update gimmy.mail_jobs set ticket_hash=null,attempts=attempts+1,state='sending',retry_at=now()+interval '9 minutes' where id=job.id;
    return jsonb_build_object('id',job.id,'address',address,'key',ticket,'children',children,
      'test',job.purpose='test','now',floor(extract(epoch from job.cutoff)*1000));
  elsif action='settle' then
    update gimmy.mail_jobs set
      state=case when payload->>'result'='accepted' then 'accepted'
                 when purpose='weekly' and attempts<3 and payload->>'result'='retry' then 'queued'
                 else 'failed' end,
      accepted_at=case when payload->>'result'='accepted' then now() end,
      retry_at=now()+interval '4 minutes'
    where id=(payload->>'id')::uuid and state='sending';
    return '{"ok":true}';
  end if;

  owner:=(payload->>'owner')::uuid;
  select email into address from auth.users where id=owner and not coalesce(is_anonymous,false);
  if nullif(address,'') is null then return '{"error":"login"}'; end if;
  fingerprint:=sha256(convert_to(lower(address),'UTF8'));
  perform pg_advisory_xact_lock(hashtext('gimmy-mail-'||owner::text));
  select * into pref from gimmy.mail_preferences where owner_id=owner for update;
  if pref.email_hash<>fingerprint or action='stop' then
    update gimmy.mail_preferences set verified_at=null,stop_token=null,challenge=null,expires_at=null,
      email_hash=fingerprint where owner_id=owner returning * into pref;
    update gimmy.mail_jobs set state='cancelled',ticket_hash=null where owner_id=owner and state in ('queued','sending');
  end if;
  if action in ('status','stop') then
    select * into job from gimmy.mail_jobs where owner_id=owner and consent=pref.stop_token and purpose='weekly' order by cutoff desc limit 1;
    return jsonb_build_object('active',pref.verified_at is not null,
      'pending',coalesce(pref.challenge is not null and pref.expires_at>now(),false),
      'latest',job.state,'acceptedAt',job.accepted_at);
  elsif action='request' then
    if pref.verified_at is not null then return '{"error":"active"}'; end if;
    if not exists(select from gimmy.learners where owner_id=owner) then return '{"error":"no_profile"}'; end if;
    if pref.last_code>now()-interval '60 seconds' or
      ((pref.last_code at time zone 'Asia/Taipei')::date=today and pref.codes_today>=4) then
      return '{"error":"slow"}';
    end if;
    code:=lpad(((('x'||left(gen_random_uuid()::text,7))::bit(28)::int)%1000000)::text,6,'0');
    insert into gimmy.mail_preferences(owner_id,email_hash,challenge,expires_at,last_code,codes_today)
      values(owner,fingerprint,sha256(convert_to(owner::text||code,'UTF8')),now()+interval '10 minutes',now(),1)
      on conflict(owner_id) do update set challenge=excluded.challenge,expires_at=excluded.expires_at,
        last_code=now(),failed_checks=0,codes_today=case when (pref.last_code at time zone 'Asia/Taipei')::date=today
        then pref.codes_today+1 else 1 end;
    return jsonb_build_object('address',address,'code',code,'request',gen_random_uuid());
  elsif action='verify' then
    if pref.challenge is null or pref.expires_at<=now() or pref.failed_checks>=5 then return '{"error":"expired"}'; end if;
    if pref.challenge is distinct from sha256(convert_to(owner::text||(payload->>'code'),'UTF8')) then
      update gimmy.mail_preferences set failed_checks=failed_checks+1,
        challenge=case when failed_checks<4 then challenge end where owner_id=owner;
      return '{"error":"incorrect"}';
    end if;
    update gimmy.mail_preferences set verified_at=now(),stop_token=gen_random_uuid(),challenge=null,expires_at=null
      where owner_id=owner;
    return '{"active":true,"pending":false}';
  elsif action='test' then
    if pref.verified_at is null then return '{"error":"verify_first"}'; end if;
    if not exists(select from gimmy.learners where owner_id=owner) then return '{"error":"no_profile"}'; end if;
    if pref.last_test>now()-interval '60 seconds' or
       ((pref.last_test at time zone 'Asia/Taipei')::date=today and pref.tests_today>=3) then return '{"error":"slow"}'; end if;
    update gimmy.mail_preferences set last_test=now(),tests_today=case when
      (pref.last_test at time zone 'Asia/Taipei')::date=today then pref.tests_today+1 else 1 end where owner_id=owner;
    ticket:=gen_random_uuid();
    insert into gimmy.mail_jobs(owner_id,consent,purpose,monday,cutoff,ticket_hash,retry_at)
    values(owner,pref.stop_token,'test',today-extract(isodow from today)::int+1,now(),
      sha256(convert_to(ticket::text,'UTF8')),now()+interval '3 minutes');
    return jsonb_build_object('ticket',ticket);
  end if;
  return '{"error":"bad_request"}';
end $$;
revoke all on function gimmy.mail_admin from public,anon,authenticated;
grant usage on schema gimmy to service_role;
grant execute on function gimmy.mail_admin to service_role;
create function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$select gimmy.mail_admin(action,payload)$$;
revoke all on function public.gimmy_mail_admin from public,anon,authenticated;
grant execute on function public.gimmy_mail_admin to service_role;

-- Sunday 12:00 UTC is Sunday 20:00 in Taiwan. Subsequent ticks drain the queue
-- and retry transient failures; they never create a second job for that week.
select cron.schedule('gimmygo-weekly-reports','*/5 12-14 * * 0','select gimmy.send_weeklies()');
notify pgrst, 'reload schema';
commit;
