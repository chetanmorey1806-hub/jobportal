-- "Report this job": students report fake jobs, the admin handles them in Admin panel > Reports.
-- Run once in Supabase > SQL Editor, after employers.sql and free-access.sql. Safe to run again.
-- A company never sees who reported it.

create table if not exists public.job_reports (
  id uuid primary key default gen_random_uuid(),
  job_ref text not null check (char_length(job_ref) between 4 and 120), -- 'jn-<uuid>' or the id of an outside job
  posted_job uuid references public.posted_jobs (id) on delete set null,
  title text not null check (char_length(title) between 1 and 200),
  company text not null check (char_length(company) between 1 and 200),
  user_id uuid not null references public.profiles (id) on delete cascade,
  reason text not null check (reason in ('money', 'fake', 'contact', 'closed', 'other')),
  details text not null default '' check (char_length(details) <= 500),
  status text not null default 'open' check (status in ('open', 'handled', 'dismissed')),
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  unique (user_id, job_ref)
);
create index if not exists job_reports_status_idx on public.job_reports (status, job_ref);
alter table public.job_reports enable row level security;
revoke all on public.job_reports from anon, authenticated; -- only through the functions below

create or replace function public.report_job(p_job text, p_reason text, p_details text default '', p_title text default '', p_company text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  j public.posted_jobs;
  t text := left(trim(coalesce(p_title, '')), 200);
  c text := left(trim(coalesce(p_company, '')), 200);
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'Only student accounts can report a job.'; end if;
  if p_reason is null or p_reason not in ('money', 'fake', 'contact', 'closed', 'other') then raise exception 'Choose a reason.'; end if;
  if char_length(coalesce(p_details, '')) > 500 then raise exception 'Please keep the details under 500 characters.'; end if;
  if p_reason = 'other' and char_length(trim(coalesce(p_details, ''))) < 5 then raise exception 'Tell us what is wrong with this job.'; end if;

  if p_job ~* '^jn-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
    -- A job on JobNexa24: title and company come from the database, not from the browser.
    select * into j from public.posted_jobs where id = substr(p_job, 4)::uuid and (status = 'approved' or public.applied_to(id));
    if not found then raise exception 'This job is closed or no longer available.'; end if;
    p_job := 'jn-' || j.id; t := j.title; c := j.company;
  elsif p_job is null or p_job !~ '^(gh|lv|hm)-.{1,115}$' or t = '' or c = '' then
    raise exception 'This job cannot be reported.';
  end if;

  perform pg_advisory_xact_lock(hashtext('report:' || uid));
  if exists (select 1 from public.job_reports where user_id = uid and job_ref = p_job) then
    raise exception 'You have already reported this job. Our team will check it.';
  end if;
  if (select count(*) from public.job_reports where user_id = uid and created_at > now() - interval '1 day') >= 10 then
    raise exception 'You have sent many reports today. Please try again tomorrow.';
  end if;
  insert into public.job_reports (job_ref, posted_job, title, company, user_id, reason, details)
  values (p_job, j.id, t, c, uid, p_reason, trim(coalesce(p_details, '')));
end;
$$;
revoke all on function public.report_job(text, text, text, text, text) from public, anon;
grant execute on function public.report_job(text, text, text, text, text) to authenticated;

-- Admin: how many jobs have open reports (the number on the tab).
create or replace function public.admin_report_count() returns int
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return (select count(distinct job_ref) from public.job_reports where status = 'open');
end;
$$;
revoke all on function public.admin_report_count() from public, anon;
grant execute on function public.admin_report_count() to authenticated;

-- Admin: one row per job with all its reports. Open: most reported first. Closed: newest first.
drop function if exists public.admin_reports(boolean);
create function public.admin_reports(p_open boolean default true)
returns table (job_ref text, title text, company text, posted_job uuid, job_status text, last_date date, reports json)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select r.job_ref, max(r.title), max(r.company), j.id, j.status, j.last_date,
      json_agg(json_build_object('id', r.id, 'reason', r.reason, 'details', r.details, 'status', r.status, 'created_at', r.created_at,
        'name', p.name, 'reg_no', p.reg_no, 'mobile', p.mobile, 'email', u.email) order by r.created_at desc)
    from public.job_reports r
    join public.profiles p on p.id = r.user_id
    join auth.users u on u.id = r.user_id
    left join public.posted_jobs j on j.id = r.posted_job
    where (r.status = 'open') = p_open
    group by r.job_ref, j.id
    order by case when p_open then count(*) end desc nulls last, max(r.created_at) desc
    limit 200;
end;
$$;
revoke all on function public.admin_reports(boolean) from public, anon;
grant execute on function public.admin_reports(boolean) to authenticated;

-- Admin: close every open report of one job.
create or replace function public.admin_close_reports(p_job text, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  if p_status not in ('handled', 'dismissed') then raise exception 'Unknown status.'; end if;
  update public.job_reports set status = p_status, closed_at = now() where job_ref = p_job and status = 'open';
end;
$$;
revoke all on function public.admin_close_reports(text, text) from public, anon;
grant execute on function public.admin_close_reports(text, text) to authenticated;
