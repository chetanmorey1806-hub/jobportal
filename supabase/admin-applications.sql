-- Admin panel → Applications: every student application to every company job, with the full student details.
-- Run once in Supabase > SQL Editor, after employers.sql. Safe to run again.
-- Only admins can call these functions; everyone else gets "Not allowed."

-- Numbers for the top of the tab (days counted in India time).
create or replace function public.admin_application_summary() returns json
language plpgsql stable security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  r json;
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  select json_build_object(
    'total', count(*),
    'today', count(*) filter (where (a.applied_at at time zone 'Asia/Kolkata')::date = today),
    'week', count(*) filter (where (a.applied_at at time zone 'Asia/Kolkata')::date > today - 7),
    'in_process', count(*) filter (where a.status in ('shortlisted', 'interview')),
    'selected', count(*) filter (where a.status = 'selected'),
    'students', count(distinct a.student_id)
  ) into r
  from public.job_applications a;
  return r;
end;
$$;
revoke all on function public.admin_application_summary() from public, anon;
grant execute on function public.admin_application_summary() to authenticated;

-- The list, newest first. p_q searches student name, mobile, email, reg. no., company and job title.
-- p_status: '' for all, or applied | shortlisted | interview | selected | rejected.
drop function if exists public.admin_applications(text, text, int, int);
create function public.admin_applications(p_q text default '', p_status text default '', p_limit int default 50, p_offset int default 0)
returns table (
  job_id uuid, job_title text, company text, job_city text, job_type text, job_mode text, job_category text,
  salary_min int, salary_max int, last_date date, job_status text,
  student_id uuid, name text, reg_no text, email text, mobile text, qualification text, college text,
  passout_year text, city text, skills text, resume_path text, resume_name text, registered_at timestamptz,
  note text, status text, applied_at timestamptz, updated_at timestamptz, total bigint
) language plpgsql stable security definer set search_path = '' as $$
declare
  q text := '%' || lower(coalesce(trim(p_q), '')) || '%';
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select j.id, j.title, j.company, j.city, j.type, j.mode, j.category,
           j.salary_min, j.salary_max, j.last_date, j.status,
           p.id, p.name, p.reg_no, u.email::text, p.mobile, p.qualification, p.college,
           p.passout_year, p.city, p.skills, p.resume_path, p.resume_name, u.created_at,
           a.note, a.status, a.applied_at, a.updated_at, count(*) over ()
    from public.job_applications a
    join public.posted_jobs j on j.id = a.job_id
    join public.profiles p on p.id = a.student_id
    join auth.users u on u.id = a.student_id
    where (coalesce(p_status, '') = '' or a.status = p_status)
      and (coalesce(trim(p_q), '') = '' or lower(concat_ws(' ', p.name, p.mobile, u.email, p.reg_no, j.company, j.title, j.city)) like q)
    order by a.applied_at desc
    limit least(greatest(coalesce(p_limit, 50), 1), 500) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
revoke all on function public.admin_applications(text, text, int, int) from public, anon;
grant execute on function public.admin_applications(text, text, int, int) to authenticated;
