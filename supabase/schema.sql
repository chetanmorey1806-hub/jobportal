-- JobNexa24 database. Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Every table has Row Level Security: a student can only read and change their own rows.

-- ---------- Profiles (one row per account, created automatically at sign-up) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 80),
  mobile text not null unique check (mobile ~ '^[6-9][0-9]{9}$'),
  qualification text check (char_length(qualification) <= 60),
  college text check (char_length(college) <= 120),
  passout_year text check (passout_year ~ '^(19|20)[0-9]{2}$'),
  city text check (char_length(city) <= 60),
  skills text check (char_length(skills) <= 300),
  resume_path text,
  resume_name text check (char_length(resume_name) <= 200),
  created_at timestamptz not null default now()
);

-- Copies the details sent with sign-up into profiles.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Subscriptions (₹199 plan). Students can read; only the server (payment) writes. ----------
create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  ends_at timestamptz not null,
  payment_id text,
  updated_at timestamptz not null default now()
);

-- ---------- Direct applications (counted against the free limit) ----------
create table if not exists public.applications (
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id text not null check (job_id ~ '^[0-9]{1,6}$'),
  plan text not null check (plan in ('free', 'premium')),
  mobile text not null check (mobile ~ '^[6-9][0-9]{9}$'),
  note text check (char_length(note) <= 300),
  interview_date date,
  interview_time time,
  applied_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

-- The only way to apply: checks the free limit on the server, so it cannot be skipped from the browser.
-- Keep 5 in step with FREE_APPLICATIONS in src/config.js.
create or replace function public.apply_direct(
  p_job_id text, p_mobile text, p_note text, p_interview_date date, p_interview_time time
) returns text language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  is_premium boolean;
  used int;
  chosen text;
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text)); -- two taps at once cannot both use the last free slot
  if exists (select 1 from public.applications where user_id = uid and job_id = p_job_id) then
    raise exception 'You have already applied to this job.';
  end if;
  select exists (select 1 from public.subscriptions where user_id = uid and ends_at > now()) into is_premium;
  if not is_premium then
    select count(*) into used from public.applications where user_id = uid and plan = 'free';
    if used >= 5 then raise exception 'LIMIT'; end if;
  end if;
  chosen := case when is_premium then 'premium' else 'free' end;
  insert into public.applications (user_id, job_id, plan, mobile, note, interview_date, interview_time)
  values (uid, p_job_id, chosen, p_mobile, nullif(p_note, ''), p_interview_date, p_interview_time);
  return chosen;
end;
$$;

-- ---------- Live jobs the student saved or applied to (a small copy is kept, as jobs can close) ----------
create table if not exists public.saved_jobs (
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id text not null check (char_length(job_id) <= 120),
  job jsonb check (job is null or pg_column_size(job) < 4000),
  created_at timestamptz not null default now(),
  primary key (user_id, job_id)
);

create table if not exists public.tracked_jobs (
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id text not null check (char_length(job_id) <= 120),
  job jsonb not null check (pg_column_size(job) < 4000),
  applied_at timestamptz not null default now(),
  interview_date date,
  interview_time time,
  primary key (user_id, job_id)
);

-- ---------- Interviews the student added ----------
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  company text not null check (char_length(company) between 1 and 120),
  title text not null check (char_length(title) between 1 and 120),
  date date not null,
  time time not null,
  mode text check (char_length(mode) <= 30),
  place text check (char_length(place) <= 300),
  topic text check (char_length(topic) <= 30),
  created_at timestamptz not null default now()
);
create index if not exists interviews_user_idx on public.interviews (user_id, date);

-- ---------- Interview preparation progress (one row per student) ----------
create table if not exists public.prep_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}' check (pg_column_size(data) < 60000),
  updated_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.applications enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.tracked_jobs enable row level security;
alter table public.interviews enable row level security;
alter table public.prep_progress enable row level security;

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "own subscription read" on public.subscriptions;
create policy "own subscription read" on public.subscriptions for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own applications read" on public.applications;
create policy "own applications read" on public.applications for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "own saved jobs" on public.saved_jobs;
create policy "own saved jobs" on public.saved_jobs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own tracked jobs" on public.tracked_jobs;
create policy "own tracked jobs" on public.tracked_jobs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own interviews" on public.interviews;
create policy "own interviews" on public.interviews for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists "own prep" on public.prep_progress;
create policy "own prep" on public.prep_progress for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Students can change only these profile columns (never id or created_at).
revoke update on public.profiles from authenticated;
grant update (name, mobile, qualification, college, passout_year, city, skills, resume_path, resume_name) on public.profiles to authenticated;

revoke all on function public.apply_direct(text, text, text, date, time) from public, anon;
grant execute on function public.apply_direct(text, text, text, date, time) to authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- ---------- Resume files (private bucket, each student has a folder named by their id) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 1048576, array[
  'application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])
on conflict (id) do nothing;

drop policy if exists "own resume read" on storage.objects;
create policy "own resume read" on storage.objects for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "own resume upload" on storage.objects;
create policy "own resume upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "own resume replace" on storage.objects;
create policy "own resume replace" on storage.objects for update to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "own resume delete" on storage.objects;
create policy "own resume delete" on storage.objects for delete to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);


-- ---------- Forgot password: is this email registered? ----------
-- Lets the forgot-password page say "This email is not registered" in red.
-- Returns only true/false, never any account details.
create or replace function public.email_registered(p_email text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users where lower(email) = lower(trim(p_email)));
$$;
revoke all on function public.email_registered(text) from public;
grant execute on function public.email_registered(text) to anon, authenticated;

-- ---------- Free unlimited applications + registration numbers ----------
-- See supabase/free-access.sql (run it after this file on a new project).

-- ---------- Company accounts, job posting, admin approval ----------
-- See supabase/employers.sql (run it after free-access.sql).
