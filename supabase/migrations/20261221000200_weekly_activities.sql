-- Keep existing grants and the per-device revision check. Append dated learning events alongside exam results.
create or replace function gimmy.device(action text, payload jsonb)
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
      coalesce(item->>'kind','') not in ('exam','redo','drill','activity') or
      coalesce(item->>'subject','') not in ('english','math') or
      jsonb_typeof(item->'time') is distinct from 'number' or octet_length(item::text)>190000
      then raise exception 'invalid_entry'; end if;
    if item->>'kind'='activity' and (
        octet_length(item::text)>1800 or
        coalesce(item->>'area','') not in ('school','book','story','review','teach','daily') or
        coalesce(item->>'grade','') !~ '^[1-7]$' or
        coalesce(item->>'unit','') !~ '^[a-zA-Z0-9._-]{1,48}$' or
        jsonb_typeof(item->'title') is distinct from 'string' or
        char_length(item->>'title') not between 1 and 96 or
        jsonb_typeof(item->'helped') is distinct from 'boolean') then
      raise exception 'invalid_entry';
    end if;
    insert into gimmy.events(learner,id,revision,entry) values(l.id,item->>'id',seen+1,item)
      on conflict(learner,id) do nothing;
  end loop;
  update gimmy.learners set state=state||patch,revision=revision+1,updated_at=now() where id=l.id returning * into l;
  return jsonb_build_object('accepted',true,'rev',l.revision,'updated',l.updated_at);
end $$;
