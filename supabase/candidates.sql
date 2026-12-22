-- Companies find students and invite them to apply.
-- Only students who switch on "Let companies find me" (Profile) are shown, without phone, email or resume.
-- A company invites a student to one of its live jobs; the student gets a notification and decides.
-- Run once in Supabase > SQL Editor, after rsvp-messages.sql and reviews.sql. Safe to run again.

alter table public.profiles add column if not exists open_to_companies boolean not null default false;
grant update (open_to_companies) on public.profiles to authenticated;
create index if not exists profiles_open_idx on public.profiles (created_at desc) where open_to_companies;

create table if not exists public.candidate_invites (
  job_id uuid not null references public.posted_jobs (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  employer_id uuid not null references public.employers (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (job_id, student_id)
);
create index if not exists candidate_invites_employer_idx on public.candidate_invites (employer_id, created_at desc);
alter table public.candidate_invites enable row level security;
revoke all on public.candidate_invites from anon, authenticated;

-- An active company account (or the admin).
create or replace function public.is_active_company() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (select 1 from public.employers where id = auth.uid() and status = 'active');
$$;
revoke all on function public.is_active_company() from public, anon;
grant execute on function public.is_active_company() to authenticated;

-- p_q matches skills, qualification, college or city. p_job (optional): flags whether each student
-- was already invited to, or applied to, that job.
create or replace function public.search_candidates(
  p_q text default '', p_city text default '', p_year text default '', p_job uuid default null,
  p_limit int default 20, p_offset int default 0
) returns table (id uuid, name text, qualification text, college text, passout_year text, city text, skills text,
                 has_resume boolean, invited boolean, applied boolean)
language plpgsql stable security definer set search_path = '' as $$
declare words text[];
begin
  if not public.is_active_company() then raise exception 'Only company accounts can search students.'; end if;
  words := array(select w from unnest(regexp_split_to_array(lower(btrim(coalesce(p_q, ''))), '[\s,]+')) w where w <> '' limit 5);
  return query
    select p.id, public.review_name(p.name), p.qualification, p.college, p.passout_year, p.city, p.skills,
           p.resume_path is not null,
           p_job is not null and exists (select 1 from public.candidate_invites i where i.job_id = p_job and i.student_id = p.id),
           p_job is not null and exists (select 1 from public.job_applications a where a.job_id = p_job and a.student_id = p.id)
    from public.profiles p
    where p.open_to_companies
      and (coalesce(btrim(p_city), '') = '' or p.city ilike '%' || btrim(p_city) || '%')
      and (coalesce(btrim(p_year), '') = '' or p.passout_year = btrim(p_year))
      and (cardinality(words) = 0 or (
        select bool_and(lower(concat_ws(' ', p.skills, p.qualification, p.college, p.city)) like '%' || w || '%') from unnest(words) w))
    order by (p.resume_path is not null) desc, p.created_at desc
    limit least(greatest(coalesce(p_limit, 20), 1), 50) offset least(greatest(coalesce(p_offset, 0), 0), 500);
end;
$$;
revoke all on function public.search_candidates(text, text, text, uuid, int, int) from public, anon;
grant execute on function public.search_candidates(text, text, text, uuid, int, int) to authenticated;

-- Invite one student to apply to one of my live jobs. At most 30 invites a day for one company.
create or replace function public.invite_candidate(p_job uuid, p_student uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare j public.posted_jobs; uid uuid := auth.uid();
begin
  if not public.is_active_company() then raise exception 'Only company accounts can invite students.'; end if;
  select * into j from public.posted_jobs where id = p_job;
  if not found or not (j.employer_id = uid or public.is_admin()) then raise exception 'Not allowed.'; end if;
  if j.status <> 'approved' or j.last_date < public.today_ist() then raise exception 'You can invite students only to a live job.'; end if;
  if not exists (select 1 from public.profiles where id = p_student and open_to_companies) then
    raise exception 'This student is not open to invites any more.';
  end if;
  if exists (select 1 from public.job_applications where job_id = p_job and student_id = p_student) then
    raise exception 'This student has already applied to this job.';
  end if;
  perform pg_advisory_xact_lock(hashtext('invites:' || uid));
  if (select count(*) from public.candidate_invites where employer_id = j.employer_id and created_at > now() - interval '24 hours') >= 30 then
    raise exception 'You can send 30 invites a day. Please try again tomorrow.';
  end if;
  insert into public.candidate_invites (job_id, student_id, employer_id) values (p_job, p_student, j.employer_id)
  on conflict do nothing;
  if not found then raise exception 'You already invited this student to this job.'; end if;
  insert into public.notifications (user_id, kind, title, body, url, dedupe)
  values (p_student, 'message', left(j.company || ' invited you to apply', 120),
          concat_ws(' · ', j.title, j.city, case when j.min_exp = 0 then 'Freshers can apply' end)
            || '. The company saw your profile on JobNexa24. Open the job to apply.',
          '/jobs/jn-' || j.id, 'invite:' || j.id)
  on conflict (user_id, dedupe) do nothing;
end;
$$;
revoke all on function public.invite_candidate(uuid, uuid) from public, anon;
grant execute on function public.invite_candidate(uuid, uuid) to authenticated;
