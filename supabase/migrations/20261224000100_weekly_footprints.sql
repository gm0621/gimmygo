begin;
-- Keep the existing one-use ticket, consent and household checks. Project
-- only the two tutor histories for each child already in that accepted job.
-- No new table, public endpoint, grant or copy of the learner snapshot.
create or replace function gimmy.coach_mail(action text,payload jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  result jsonb := gimmy.mail_admin(action,payload);
  cutoff timestamptz;
begin
  if action='take' and result ? 'children' then
    cutoff:=to_timestamp((result->>'now')::double precision/1000);
    result:=jsonb_set(result,'{children}',(select jsonb_agg(c||jsonb_build_object(
        'feedback',gimmy.feedback_list((c->>'id')::uuid,cutoff),
        'state',jsonb_build_object(
          'gimmygo.learning.english.v1',jsonb_build_object('tutorMemory',
            l.state->'gimmygo.learning.english.v1'->'tutorMemory'),
          'gimmygo.learning.math.v1',jsonb_build_object('tutorMemory',
            l.state->'gimmygo.learning.math.v1'->'tutorMemory')
        )) order by n)
      from jsonb_array_elements(result->'children') with ordinality as t(c,n)
      left join gimmy.learners l on l.id=(c->>'id')::uuid));
  end if;
  return result;
end $$;
commit;
