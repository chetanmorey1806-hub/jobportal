-- Reminders for dates students save themselves (run once in Supabase → SQL Editor, after notifications.sql).
--   Govt exam dates:      prep_progress.data.exams = [{ id, exam, name, kind: form|admit|exam, date: 'YYYY-MM-DD' }]
--   Application tracker:  prep_progress.data.apps  = { "<job id>": { stage, note, next: 'YYYY-MM-DD', title, company } }
-- api/deliver.js calls queue_student_reminders() on every scheduled run (morning and evening, vercel.json).
-- Each date gets one reminder 3 days before, 1 day before and on the day. Safe to run again.

-- Students write this JSON themselves, so a bad date must never stop the reminders of everyone else.
create or replace function public.safe_date(p text) returns date
language plpgsql immutable set search_path = '' as $$
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return p::date;
exception when others then
  return null;
end;
$$;

create or replace function public.queue_student_reminders(p_now timestamptz default now()) returns int
language plpgsql security definer set search_path = '' as $$
declare
  today date := (p_now at time zone 'Asia/Kolkata')::date;
  n int;
begin
  insert into public.notifications (user_id, kind, title, body, url, dedupe)
  select r.user_id, 'reminder',
    case r.what
      when 'form' then 'Form last date'
      when 'admit' then 'Admit card'
      when 'exam' then 'Exam'
      else 'Next step'
    end || case r.day - today when 0 then ' today' when 1 then ' tomorrow' else ' in 3 days' end,
    left(concat_ws(' · ', r.name, nullif(r.company, ''), to_char(r.day, 'FMDD Mon YYYY')), 200),
    r.url,
    'student:' || r.ref || ':' || r.day || ':' || (r.day - today)
  from (
    select p.user_id, left(e ->> 'name', 80) as name, null::text as company, e ->> 'kind' as what,
           public.safe_date(e ->> 'date') as day, '/govt-jobs' as url, 'exam:' || left(e ->> 'id', 120) as ref
    from public.prep_progress p
    cross join lateral jsonb_array_elements(case when jsonb_typeof(p.data -> 'exams') = 'array' then p.data -> 'exams' else '[]'::jsonb end) e
    where jsonb_typeof(e) = 'object'
    union all
    select p.user_id, left(coalesce(a.value ->> 'title', 'Your job application'), 120), left(a.value ->> 'company', 80), 'next',
           public.safe_date(a.value ->> 'next'), '/applied-jobs', 'app:' || left(a.key, 120)
    from public.prep_progress p
    cross join lateral jsonb_each(case when jsonb_typeof(p.data -> 'apps') = 'object' then p.data -> 'apps' else '{}'::jsonb end) a
    where jsonb_typeof(a.value) = 'object' and coalesce(a.value ->> 'stage', '') not in ('offer', 'rejected')
  ) r
  join public.profiles pr on pr.id = r.user_id
  where r.day is not null and r.name is not null and r.day - today in (0, 1, 3)
  on conflict (user_id, dedupe) do nothing;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.queue_student_reminders(timestamptz) from public, anon, authenticated;
grant execute on function public.queue_student_reminders(timestamptz) to service_role;
