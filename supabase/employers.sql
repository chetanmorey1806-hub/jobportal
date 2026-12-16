-- JobNexa24: company (employer) accounts, job posting, admin approval and applications.
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste all of this → Run.
-- Run it AFTER schema.sql and free-access.sql. Safe to run again: nothing is duplicated.
--
-- How it works:
--   * A company registers at /employer/register. Its row goes into public.employers (not profiles),
--     so companies never get a student registration number.
--   * A company posts a job. It stays 'pending' until an admin approves it. Only approved jobs whose
--     last date has not passed are visible to students.
--   * Any change a company makes to a job sends it back to 'pending' for a fresh review.
--   * Students apply with apply_posted(). The company sees only the students who applied to its own jobs.
--   * Admins are listed in public.admins. Make yourself admin with the line at the very end of this file.

-- ======================================================================
-- 1. Admins
-- ======================================================================
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists "own admin row" on public.admins;
create policy "own admin row" on public.admins for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.admins from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ======================================================================
-- 2. Companies (employers)
-- ======================================================================
create table if not exists public.employers (
  id uuid primary key references auth.users (id) on delete cascade,
  company text not null check (char_length(company) between 2 and 120),
  contact_name text not null check (char_length(contact_name) between 2 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  city text check (char_length(city) <= 60),
  website text check (char_length(website) <= 200),
  about text check (char_length(about) <= 1000),
  status text not null default 'active' check (status in ('active', 'blocked')),
  created_at timestamptz not null default now()
);
alter table public.employers enable row level security;

drop policy if exists "employer read" on public.employers;
create policy "employer read" on public.employers for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());
drop policy if exists "employer update" on public.employers;
create policy "employer update" on public.employers for update to authenticated
  using (id = (select auth.uid()) or public.is_admin())
  with check (id = (select auth.uid()) or public.is_admin());
revoke insert, delete on public.employers from anon, authenticated;
revoke update on public.employers from anon, authenticated;
grant update (company, contact_name, phone, city, website, about, status) on public.employers to authenticated;

-- A company cannot unblock itself; only an admin changes status.
create or replace function public.employers_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then new.status := old.status; end if;
  return new;
end;
$$;
drop trigger if exists employers_guard on public.employers;
create trigger employers_guard before update on public.employers
  for each row execute function public.employers_guard();

-- Sign-up: students go to profiles (exactly as before), companies go to employers.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_user_meta_data ->> 'role' = 'employer' then
    insert into public.employers (id, company, contact_name, phone, city, website)
    values (
      new.id,
      new.raw_user_meta_data ->> 'company',
      new.raw_user_meta_data ->> 'contact_name',
      new.raw_user_meta_data ->> 'phone',
      nullif(new.raw_user_meta_data ->> 'city', ''),
      nullif(new.raw_user_meta_data ->> 'website', '')
    );
    return new;
  end if;
  insert into public.profiles (id, name, mobile, qualification, college, passout_year, city, skills)
  values (
    new.id,
    new.raw_user_meta_data ->> 'name',
    new.raw_user_meta_data ->> 'mobile',
    nullif(new.raw_user_meta_data ->> 'qualification', ''),
    nullif(new.raw_user_meta_data ->> 'college', ''),
    nullif(new.raw_user_meta_data ->> 'passout_year', ''),
    nullif(new.raw_user_meta_data ->> 'city', ''),
    nullif(new.raw_user_meta_data ->> 'skills', '')
  );
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ======================================================================
-- 3. Jobs posted by companies
-- ======================================================================
create table if not exists public.posted_jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers (id) on delete cascade,
  company text not null,
  title text not null check (char_length(title) between 2 and 100),
  city text not null check (char_length(city) between 2 and 60),
  mode text not null check (mode in ('On-site', 'Hybrid', 'Remote')),
  type text not null check (type in ('Full-time', 'Part-time', 'Internship', 'Contract')),
  category text not null check (char_length(category) between 2 and 60),
  min_exp int not null default 0 check (min_exp between 0 and 30),
  salary_min int check (salary_min between 0 and 10000000),
  salary_max int check (salary_max between 0 and 10000000),
  openings int not null default 1 check (openings between 1 and 10000),
  qualification text check (char_length(qualification) <= 120),
  skills text check (char_length(skills) <= 300),
  description text not null check (char_length(description) between 30 and 5000),
  last_date date not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'closed')),
  reject_reason text check (char_length(reject_reason) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz,
  check (salary_max is null or salary_min is null or salary_max >= salary_min)
);
create index if not exists posted_jobs_live_idx on public.posted_jobs (status, last_date);
create index if not exists posted_jobs_employer_idx on public.posted_jobs (employer_id);
alter table public.posted_jobs enable row level security;

-- Today in India (the database clock is UTC).
create or replace function public.today_ist() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

-- Sets the owner, company name and status, so a company can never approve its own job.
create or replace function public.posted_jobs_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  emp public.employers;
  admin boolean := public.is_admin();
  changed boolean;
begin
  if tg_op = 'INSERT' then
    select * into emp from public.employers where id = auth.uid();
    if not found then raise exception 'Only company accounts can post jobs.'; end if;
    if emp.status = 'blocked' then raise exception 'This company account is blocked. Please contact support.'; end if;
    if new.last_date < public.today_ist() then raise exception 'Last date to apply cannot be in the past.'; end if;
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

  select * into emp from public.employers where id = auth.uid();
  if emp.status = 'blocked' then raise exception 'This company account is blocked. Please contact support.'; end if;
  new.company := emp.company;
  new.approved_at := old.approved_at;
  changed := (new.title, new.city, new.mode, new.type, new.category, new.min_exp, new.salary_min, new.salary_max,
              new.openings, new.qualification, new.skills, new.description, new.last_date)
    is distinct from (old.title, old.city, old.mode, old.type, old.category, old.min_exp, old.salary_min, old.salary_max,
              old.openings, old.qualification, old.skills, old.description, old.last_date);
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

-- ======================================================================
-- 4. Applications to posted jobs
-- ======================================================================
create table if not exists public.job_applications (
  job_id uuid not null references public.posted_jobs (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  note text check (char_length(note) <= 300),
  status text not null default 'applied' check (status in ('applied', 'shortlisted', 'interview', 'selected', 'rejected')),
  notified boolean not null default false,
  applied_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (job_id, student_id)
);
create index if not exists job_applications_student_idx on public.job_applications (student_id);
alter table public.job_applications enable row level security;
revoke insert, update, delete on public.job_applications from anon, authenticated;

-- Helpers used by the rules below (they avoid rules that point at each other).
create or replace function public.owns_job(p_job uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.posted_jobs where id = p_job and employer_id = auth.uid());
$$;
create or replace function public.applied_to(p_job uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.job_applications where job_id = p_job and student_id = auth.uid());
$$;
revoke all on function public.owns_job(uuid) from public, anon;
revoke all on function public.applied_to(uuid) from public, anon;
grant execute on function public.owns_job(uuid) to authenticated;
grant execute on function public.applied_to(uuid) to authenticated;

-- Who can see a job: everyone sees approved jobs until the last date; the company sees its own;
-- a student keeps seeing a job they applied to; admins see everything.
drop policy if exists "live jobs" on public.posted_jobs;
create policy "live jobs" on public.posted_jobs for select to anon, authenticated
  using (status = 'approved' and last_date >= public.today_ist());
drop policy if exists "own or applied or admin" on public.posted_jobs;
create policy "own or applied or admin" on public.posted_jobs for select to authenticated
  using (employer_id = (select auth.uid()) or public.applied_to(id) or public.is_admin());
drop policy if exists "company posts" on public.posted_jobs;
create policy "company posts" on public.posted_jobs for insert to authenticated
  with check (employer_id = (select auth.uid()));
drop policy if exists "company or admin edits" on public.posted_jobs;
create policy "company or admin edits" on public.posted_jobs for update to authenticated
  using (employer_id = (select auth.uid()) or public.is_admin())
  with check (employer_id = (select auth.uid()) or public.is_admin());
drop policy if exists "admin deletes" on public.posted_jobs;
create policy "admin deletes" on public.posted_jobs for delete to authenticated using (public.is_admin());
revoke insert, update, delete on public.posted_jobs from anon;

drop policy if exists "applications read" on public.job_applications;
create policy "applications read" on public.job_applications for select to authenticated
  using (student_id = (select auth.uid()) or public.owns_job(job_id) or public.is_admin());

-- A student applies. Only students (profiles) can apply, only to live jobs, only once.
create or replace function public.apply_posted(p_job uuid, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  if not exists (select 1 from public.profiles where id = uid) then
    raise exception 'Only student accounts can apply to jobs.';
  end if;
  if not exists (select 1 from public.posted_jobs where id = p_job and status = 'approved' and last_date >= public.today_ist()) then
    raise exception 'This job is closed or no longer available.';
  end if;
  if exists (select 1 from public.job_applications where job_id = p_job and student_id = uid) then
    raise exception 'You have already applied to this job.';
  end if;
  insert into public.job_applications (job_id, student_id, note) values (p_job, uid, nullif(trim(p_note), ''));
end;
$$;
revoke all on function public.apply_posted(uuid, text) from public, anon;
grant execute on function public.apply_posted(uuid, text) to authenticated;

-- The company (or an admin) sees the students who applied to one job.
create or replace function public.job_applicants(p_job uuid)
returns table (
  student_id uuid, name text, reg_no text, email text, mobile text, qualification text, college text,
  passout_year text, city text, skills text, resume_path text, resume_name text, note text, status text, applied_at timestamptz
) language plpgsql stable security definer set search_path = '' as $$
begin
  if not (public.owns_job(p_job) or public.is_admin()) then raise exception 'Not allowed.'; end if;
  return query
    select p.id, p.name, p.reg_no, u.email::text, p.mobile, p.qualification, p.college,
           p.passout_year, p.city, p.skills, p.resume_path, p.resume_name, a.note, a.status, a.applied_at
    from public.job_applications a
    join public.profiles p on p.id = a.student_id
    join auth.users u on u.id = a.student_id
    where a.job_id = p_job
    order by a.applied_at desc;
end;
$$;
revoke all on function public.job_applicants(uuid) from public, anon;
grant execute on function public.job_applicants(uuid) to authenticated;

-- The company (or an admin) moves an applicant along: shortlisted, interview, selected, rejected.
create or replace function public.set_applicant_status(p_job uuid, p_student uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (public.owns_job(p_job) or public.is_admin()) then raise exception 'Not allowed.'; end if;
  if p_status not in ('applied', 'shortlisted', 'interview', 'selected', 'rejected') then raise exception 'Unknown status.'; end if;
  update public.job_applications set status = p_status, updated_at = now() where job_id = p_job and student_id = p_student;
end;
$$;
revoke all on function public.set_applicant_status(uuid, uuid, text) from public, anon;
grant execute on function public.set_applicant_status(uuid, uuid, text) to authenticated;

-- A company may open the resume of a student who applied to one of its jobs (admins: any applicant).
create or replace function public.can_view_resume(p_folder text) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (
    select 1 from public.job_applications a join public.posted_jobs j on j.id = a.job_id
    where a.student_id::text = p_folder and j.employer_id = auth.uid()
  );
$$;
revoke all on function public.can_view_resume(text) from public, anon;
grant execute on function public.can_view_resume(text) to authenticated;
drop policy if exists "employer reads applicant resume" on storage.objects;
create policy "employer reads applicant resume" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and public.can_view_resume((storage.foldername(name))[1]));

-- ======================================================================
-- 5. Admin panel helpers
-- ======================================================================
create or replace function public.admin_stats() returns json
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return json_build_object(
    'students', (select count(*) from public.profiles),
    'companies', (select count(*) from public.employers),
    'pending', (select count(*) from public.posted_jobs where status = 'pending'),
    'live', (select count(*) from public.posted_jobs where status = 'approved' and last_date >= public.today_ist()),
    'applications', (select count(*) from public.job_applications)
  );
end;
$$;
create or replace function public.admin_companies()
returns table (id uuid, company text, contact_name text, email text, phone text, city text, website text,
               status text, created_at timestamptz, jobs bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select e.id, e.company, e.contact_name, u.email::text, e.phone, e.city, e.website, e.status, e.created_at,
           (select count(*) from public.posted_jobs j where j.employer_id = e.id)
    from public.employers e join auth.users u on u.id = e.id
    order by e.created_at desc;
end;
$$;
revoke all on function public.admin_stats() from public, anon;
revoke all on function public.admin_companies() from public, anon;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_companies() to authenticated;

-- ======================================================================
-- 6. Make yourself admin (run AFTER you register your company account at /employer/register)
-- ======================================================================
-- Remove the two dashes at the start of the next line, put your email in place of the example, and run it:
-- insert into public.admins (user_id) select id from auth.users where email = 'your-email@example.com' on conflict do nothing;
