begin;
-- The same write must pass all existing checks first. The context is private
-- to the mail worker. Never grant the client access to this RPC or the rows.
create function gimmy.save_and_preview(payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  saved jsonb := gimmy.mail_response('card_response',payload);
  c gimmy.mail_cards;
  work jsonb := '[]';
  parts text[];
  report_start date;
begin
  if saved->>'saved' is distinct from 'true' then return saved; end if;
  select * into strict c from gimmy.mail_cards where token=(payload->>'key')::uuid;
  if c.job is null then
    report_start:=date_trunc('week',c.expires_at at time zone 'Asia/Taipei')::date;
  else
    select monday+7 into strict report_start from gimmy.mail_jobs where id=c.job;
    parts:=string_to_array(c.unit,'.');
    -- This week's same-unit practice plus same-book exam history, needed to
    -- resolve older mistakes. Exclude work after this click, even on Sunday.
    select coalesce(jsonb_agg(e.entry order by e.revision,e.id),'[]'::jsonb) into work
      from gimmy.events e
      where e.learner=c.learner and e.entry->>'subject'=parts[1] and e.entry->>'grade'=parts[2]
        and (e.entry->>'time')::numeric<=extract(epoch from now())*1000
        and case when e.entry->>'kind'='activity' then
          (e.entry->>'time')::numeric>=extract(epoch from
            (report_start::timestamp at time zone 'Asia/Taipei'))*1000
          and c.unit=concat_ws('.',parts[1],parts[2],
            case when e.entry->>'area' in ('book','school') then (e.entry->>'term')||'.'||(e.entry->>'publisher')
              when e.entry->>'area'='daily' then 'daily' else 'story' end,e.entry->>'unit')
          else e.entry->>'term'=parts[3] and e.entry->>'publisher'=parts[4] end;
  end if;
  return saved||jsonb_build_object('context',jsonb_build_object(
    'unit',c.unit,'start',report_start,'now',floor(extract(epoch from now())*1000),'events',work));
end $$;
revoke all on function gimmy.save_and_preview from public,anon,authenticated,service_role;
grant execute on function gimmy.save_and_preview to service_role;
create or replace function public.gimmy_mail_admin(action text,payload jsonb)
returns jsonb language sql security invoker set search_path='' as $$
  select case when action='save_and_preview' then gimmy.save_and_preview(payload)
    when action in ('issue_cards','card_response') then gimmy.mail_response(action,payload)
    else gimmy.coach_mail(action,payload) end
$$;
notify pgrst, 'reload schema';
commit;
