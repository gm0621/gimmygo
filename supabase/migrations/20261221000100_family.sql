-- Only the two narrowly scoped RPCs below are exposed through the Data API.
create schema gimmy;
revoke all on schema gimmy from public;
grant usage on schema gimmy to anon, authenticated;

create table gimmy.learners (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 12 and nickname !~ '[[:cntrl:]<>]'),
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  code_hash bytea unique,
  expires timestamptz,
  revision bigint not null default 0,
  state jsonb not null default '{}'
);
create index learners_owner on gimmy.learners(owner_id);
create table gimmy.devices (
  id uuid primary key default gen_random_uuid(),
  learner uuid not null references gimmy.learners(id) on delete cascade,
  token_hash bytea unique not null,
  created_at timestamptz not null default now(),
  expires timestamptz not null default now()+interval '90 days'
);
create index devices_learner on gimmy.devices(learner);
create table gimmy.events (
  learner uuid not null references gimmy.learners(id) on delete cascade,
  id text not null,
  revision bigint not null,
  entry jsonb not null,
  primary key(learner,id)
);
create index events_revision on gimmy.events(learner,revision);
alter table gimmy.learners enable row level security;
alter table gimmy.devices enable row level security;
alter table gimmy.events enable row level security;
revoke all on all tables in schema gimmy from public, anon, authenticated;

create function gimmy.snapshot(l gimmy.learners, since_rev bigint)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object('id',l.id,'name',l.nickname,'rev',l.revision,'updated',l.updated_at,
    'state',case when l.revision=since_rev then null else l.state end,
    'events',coalesce((select jsonb_agg(e.entry order by e.revision,e.id)
      from gimmy.events e where e.learner=l.id and e.revision>since_rev),'[]'::jsonb))
$$;
revoke all on function gimmy.snapshot from public, anon, authenticated;

create function gimmy.parent(action text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  uid uuid := auth.uid();
  l gimmy.learners;
  code text;
begin
  if uid is null or coalesce(auth.jwt()->>'email','')='' or auth.jwt()->>'is_anonymous'='true' then
    raise exception 'login_required' using errcode='42501';
  end if;
  if action='list' then
    return coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',nickname,'updated',updated_at)
      order by created_at) from gimmy.learners where owner_id=uid),'[]'::jsonb);
  elsif action='create' then
    perform pg_advisory_xact_lock(hashtext(uid::text));
    if (select count(*) from gimmy.learners where owner_id=uid)>=8 then raise exception 'profile_limit'; end if;
    insert into gimmy.learners(owner_id,nickname) values(uid,btrim(payload->>'name')) returning * into l;
    return jsonb_build_object('id',l.id,'name',l.nickname);
  end if;
  select * into l from gimmy.learners where id=(payload->>'child')::uuid and owner_id=uid for update;
  if not found then raise exception 'not_allowed' using errcode='42501'; end if;
  if action='view' then
    return gimmy.snapshot(l,-1)||jsonb_build_object('devices',coalesce((
      select jsonb_agg(jsonb_build_object('id',id,'created',created_at,'expires',expires) order by created_at)
      from gimmy.devices where learner=l.id and expires>now()),'[]'::jsonb));
  elsif action='code' then
    code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,12));
    update gimmy.learners set code_hash=sha256(convert_to(code,'UTF8')),expires=now()+interval '10 minutes'
      where id=l.id and owner_id=uid;
    return jsonb_build_object('code',code,'expires',now()+interval '10 minutes');
  elsif action='cancel' then
    update gimmy.learners set code_hash=null,expires=null where id=l.id and owner_id=uid;
  elsif action='revoke' then
    delete from gimmy.devices where learner=l.id and id=(payload->>'device')::uuid;
  elsif action='delete' then
    delete from gimmy.learners where id=l.id and owner_id=uid;
  else raise exception 'unknown_action';
  end if;
  return '{"ok":true}';
end $$;

create function gimmy.device(action text, payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  l gimmy.learners;
  d gimmy.devices;
  token text := payload->>'token';
  seen bigint;
  patch jsonb := coalesce(payload->'patch','{}');
  items jsonb := coalesce(payload->'events','[]');
  item jsonb;
begin
  if action='pair' then
    if (payload->>'code') !~ '^[A-F0-9]{12}$' then raise exception 'invalid_code'; end if;
    -- Atomic consumption: even parallel requests can claim one code only once.
    update gimmy.learners set code_hash=null,expires=null
      where code_hash=sha256(convert_to(payload->>'code','UTF8')) and expires>now() returning * into l;
    if not found then raise exception 'invalid_code'; end if;
    delete from gimmy.devices where learner=l.id and expires<=now();
    if (select count(*) from gimmy.devices where learner=l.id)>=12 then raise exception 'device_limit'; end if;
    token:=gen_random_uuid()::text||gen_random_uuid()::text;
    insert into gimmy.devices(learner,token_hash) values(l.id,sha256(convert_to(token,'UTF8'))) returning * into d;
    return jsonb_build_object('id',l.id,'name',l.nickname,'token',token,'device',d.id,'expires',d.expires);
  end if;
  select * into d from gimmy.devices where token_hash=sha256(convert_to(token,'UTF8')) and expires>now();
  if not found then raise exception 'device_expired'; end if;
  select * into l from gimmy.learners where id=d.learner for update;
  if not found or not exists(select from gimmy.devices where id=d.id and learner=l.id and expires>now())
    then raise exception 'device_expired'; end if;
  if action='leave' then
    delete from gimmy.devices where id=d.id;
    return '{"ok":true}';
  elsif action<>'sync' or action is null then raise exception 'unknown_action'; end if;
  seen:=coalesce((payload->>'rev')::bigint,-1);
  if seen<0 or seen<>l.revision then
    return gimmy.snapshot(l,case when seen>l.revision then -1 else seen end)||'{"accepted":false}'::jsonb;
  end if;
  if patch='{}' and items='[]' then return gimmy.snapshot(l,seen)||'{"accepted":true}'::jsonb; end if;
  if jsonb_typeof(patch)<>'object' or jsonb_typeof(items)<>'array' or jsonb_array_length(items)>30 or
      octet_length(payload::text)>1800000 or octet_length((l.state||patch)::text)>600000 then
    raise exception 'invalid_size';
  end if;
  if exists(select from jsonb_each(patch) as p(k,v) where jsonb_typeof(v)<>'object' or
    k !~ '^(buddy1[.](fruit|campus|cases|lastCase|lastStation|detective|fairStory|fairEnglish[1-6](-[2-4])?|summers|math)|gimmygo[.]((world|post)[.]v1|(learning|books|school)[.](math|english)[.]v1|school[.](math|english)[.]v1[.](selection|last)|resume[.]v1))$') then
    raise exception 'invalid_patch';
  end if;
  foreach item in array array(select jsonb_array_elements(items)) loop
    if coalesce(item->>'id','') !~ '^[a-zA-Z0-9-]{5,80}$' or
      coalesce(item->>'kind','') not in ('exam','redo','drill') or
      coalesce(item->>'subject','') not in ('english','math') or
      jsonb_typeof(item->'time') is distinct from 'number' or octet_length(item::text)>190000
      then raise exception 'invalid_entry'; end if;
    insert into gimmy.events(learner,id,revision,entry) values(l.id,item->>'id',seen+1,item)
      on conflict(learner,id) do nothing;
  end loop;
  update gimmy.learners set state=state||patch,revision=revision+1,updated_at=now() where id=l.id returning * into l;
  return jsonb_build_object('accepted',true,'rev',l.revision,'updated',l.updated_at);
end $$;

revoke all on function gimmy.parent from public,anon,authenticated;
revoke all on function gimmy.device from public,anon,authenticated;
grant execute on function gimmy.parent to authenticated;
grant execute on function gimmy.device to anon;
create function public.gimmy_parent(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$select gimmy.parent(action,payload)$$;
create function public.gimmy_device(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$select gimmy.device(action,payload)$$;
revoke all on function public.gimmy_parent from public,anon,authenticated;
revoke all on function public.gimmy_device from public,anon,authenticated;
grant execute on function public.gimmy_parent to authenticated;
grant execute on function public.gimmy_device to anon;
notify pgrst, 'reload schema';
