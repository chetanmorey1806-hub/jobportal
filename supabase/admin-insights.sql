-- Admin → Insights: daily sign-ups and applications, top jobs and student cities.
-- Run once in Supabase > SQL Editor, after employers.sql. Safe to run again.

create or replace function public.admin_insights(p_days int default 30) returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  n int := least(greatest(coalesce(p_days, 30), 7), 90);
  last_day date := public.today_ist();
  first_day date := public.today_ist() - (least(greatest(coalesce(p_days, 30), 7), 90) - 1);
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return json_build_object(
    'days', n,
    'totals', json_build_object(
      'students', (select count(*) from public.profiles),
      'new_students', (select count(*) from public.profiles where (created_at at time zone 'Asia/Kolkata')::date >= first_day),
      'applications', (select count(*) from public.job_applications),
      'new_applications', (select count(*) from public.job_applications where (applied_at at time zone 'Asia/Kolkata')::date >= first_day),
      'companies', (select count(*) from public.employers),
      'live_jobs', (select count(*) from public.posted_jobs where status = 'approved' and last_date >= last_day)
    ),
    'daily', (
      select json_agg(json_build_object('day', d.day,
        'students', (select count(*) from public.profiles p where (p.created_at at time zone 'Asia/Kolkata')::date = d.day),
        'applications', (select count(*) from public.job_applications a where (a.applied_at at time zone 'Asia/Kolkata')::date = d.day))
        order by d.day)
      from (select generate_series(first_day, last_day, interval '1 day')::date as day) d
    ),
    'top_jobs', coalesce((
      select json_agg(t) from (
        select j.id, j.title, j.company, j.city, count(*)::int as n
        from public.job_applications a join public.posted_jobs j on j.id = a.job_id
        where (a.applied_at at time zone 'Asia/Kolkata')::date >= first_day
        group by j.id order by n desc, j.title limit 8
      ) t), '[]'::json),
    'cities', coalesce((
      select json_agg(c) from (
        select initcap(btrim(p.city)) as city, count(*)::int as n
        from public.profiles p where coalesce(btrim(p.city), '') <> ''
        group by initcap(btrim(p.city)) order by n desc, city limit 8
      ) c), '[]'::json)
  );
end;
$$;
revoke all on function public.admin_insights(int) from public, anon;
grant execute on function public.admin_insights(int) to authenticated;
