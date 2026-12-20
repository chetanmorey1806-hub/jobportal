-- Online interview: a company job can have a walk-in OR an online interview date.
-- The date, time and "venue" columns from walkin.sql are reused; for an online
-- interview the venue column holds the joining details (Google Meet, Zoom, phone…).
-- Run once in Supabase > SQL Editor, after walkin.sql. Safe to run again.

alter table public.posted_jobs add column if not exists interview_mode text;
update public.posted_jobs set interview_mode = 'walkin' where walkin_date is not null and interview_mode is null;

alter table public.posted_jobs drop constraint if exists posted_jobs_interview_mode_check;
alter table public.posted_jobs add constraint posted_jobs_interview_mode_check check (
  interview_mode is null or interview_mode in ('walkin', 'online')
);

-- Same guard as walkin.sql, now also keeping interview_mode tidy and sending the
-- job for review again when a company switches between walk-in and online.
create or replace function public.posted_jobs_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  emp public.employers;
  admin boolean := public.is_admin();
  changed boolean;
begin
  if new.walkin_date is null then new.interview_mode := null;
  else new.interview_mode := coalesce(new.interview_mode, 'walkin');
  end if;

  if tg_op = 'INSERT' then
    select * into emp from public.employers where id = auth.uid();
    if not found then raise exception 'Only company accounts can post jobs.'; end if;
    if emp.status = 'blocked' then raise exception 'This company account is blocked. Please contact support.'; end if;
    if new.last_date < public.today_ist() then raise exception 'Last date to apply cannot be in the past.'; end if;
    if new.walkin_date < public.today_ist() then raise exception 'Interview date cannot be in the past.'; end if;
    new.employer_id := emp.id;
    new.company := emp.company;
    new.status := case when admin then 'approved' else 'pending' end;
    new.approved_at := case when admin then now() end;
    new.reject_reason := null;
    new.created_at := now();
    new.updated_at := now();
    return new;
  end if;

  new.id := old.id;
  new.employer_id := old.employer_id;
  new.created_at := old.created_at;
  new.updated_at := now();
  if admin then
    if new.status = 'approved' and old.status <> 'approved' then new.approved_at := now(); new.reject_reason := null; end if;
    return new;
  end if;

  if new.walkin_date is distinct from old.walkin_date and new.walkin_date < public.today_ist() then
    raise exception 'Interview date cannot be in the past.';
  end if;
  select * into emp from public.employers where id = auth.uid();
  if emp.status = 'blocked' then raise exception 'This company account is blocked. Please contact support.'; end if;
  new.company := emp.company;
  new.approved_at := old.approved_at;
  changed := (new.title, new.city, new.mode, new.type, new.category, new.min_exp, new.salary_min, new.salary_max,
              new.openings, new.qualification, new.skills, new.description, new.last_date,
              new.walkin_date, new.walkin_from, new.walkin_to, new.walkin_venue, new.interview_mode)
    is distinct from (old.title, old.city, old.mode, old.type, old.category, old.min_exp, old.salary_min, old.salary_max,
              old.openings, old.qualification, old.skills, old.description, old.last_date,
              old.walkin_date, old.walkin_from, old.walkin_to, old.walkin_venue, old.interview_mode);
  if new.status = 'closed' then
    new.reject_reason := old.reject_reason;          -- the company closed the job
  elsif changed or new.status <> old.status then
    new.status := 'pending';                          -- edited or reopened: admin checks it again
    new.reject_reason := null;
    new.approved_at := null;
  else
    new.status := old.status;
    new.reject_reason := old.reject_reason;
  end if;
  return new;
end;
$$;
drop trigger if exists posted_jobs_guard on public.posted_jobs;
create trigger posted_jobs_guard before insert or update on public.posted_jobs
  for each row execute function public.posted_jobs_guard();
