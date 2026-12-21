-- 1. "I'm going" for walk-in / online interviews, with reminders the day before and on the day.
-- 2. Companies message their applicants (bell, phone and email).
-- Run once in Supabase > SQL Editor, after notifications.sql and office-address.sql. Safe to run again.

-- ======================================================================
-- 1. Interview RSVP
-- ======================================================================
create table if not exists public.walkin_rsvps (
  job_id uuid not null references public.posted_jobs (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (job_id, student_id)
);
create index if not exists walkin_rsvps_student_idx on public.walkin_rsvps (student_id);
alter table public.walkin_rsvps enable row level security;
revoke all on public.walkin_rsvps from anon, authenticated;
grant select on public.walkin_rsvps to authenticated;
drop policy if exists "own rsvps" on public.walkin_rsvps;
create policy "own rsvps" on public.walkin_rsvps for select to authenticated using (student_id = (select auth.uid()));

-- A student says they are coming (p_going) or no longer coming. Returns how many are going.
create or replace function public.rsvp_walkin(p_job uuid, p_going boolean) returns int
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'Only student accounts can do this.'; end if;
  if p_going then
    if not exists (select 1 from public.posted_jobs where id = p_job and status = 'approved'
                   and walkin_date is not null and walkin_date >= public.today_ist()) then
      raise exception 'This interview date has passed or the job is closed.';
    end if;
    if (select count(*) from public.walkin_rsvps r join public.posted_jobs j on j.id = r.job_id
        where r.student_id = uid and j.walkin_date >= public.today_ist()) >= 20 then
      raise exception 'You can mark up to 20 upcoming interviews.';
    end if;
    insert into public.walkin_rsvps (job_id, student_id) values (p_job, uid) on conflict do nothing;
  else
    delete from public.walkin_rsvps where job_id = p_job and student_id = uid;
  end if;
  select count(*) into n from public.walkin_rsvps where job_id = p_job;
  return n;
end;
$$;
revoke all on function public.rsvp_walkin(uuid, boolean) from public, anon;
grant execute on function public.rsvp_walkin(uuid, boolean) to authenticated;

-- How many are going, and whether I am. Only the count is public, never who.
create or replace function public.walkin_going(p_job uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'count', (select count(*) from public.walkin_rsvps r where r.job_id = p_job),
    'me', exists (select 1 from public.walkin_rsvps r where r.job_id = p_job and r.student_id = auth.uid()))
  where exists (select 1 from public.posted_jobs j where j.id = p_job
                and (j.status = 'approved' or j.employer_id = auth.uid() or public.is_admin()));
$$;
revoke all on function public.walkin_going(uuid) from public;
grant execute on function public.walkin_going(uuid) to anon, authenticated;

-- Reminders: same as notifications.sql, plus students who said they are going (they may not have applied).
-- The dedupe key is the same for both, so a student who applied and said "going" gets one reminder.
create or replace function public.queue_interview_reminders(p_now timestamptz default now()) returns int
language plpgsql security definer set search_path = '' as $$
declare
  local_now timestamp := p_now at time zone 'Asia/Kolkata';
  today date := (p_now at time zone 'Asia/Kolkata')::date;
  n int;
begin
  insert into public.notifications (user_id, kind, title, body, url, dedupe)
  select distinct on (i.user_id, i.ref) i.user_id, 'reminder',
    case when i.day = today then 'Interview today' else 'Interview tomorrow' end
      || coalesce(' at ' || to_char(i.at, 'FMHH12:MI AM'), ''),
    concat_ws('. ', i.title || coalesce(' at ' || nullif(i.company, ''), ''), nullif(i.place, '')),
    i.url, 'reminder:' || i.ref || ':' || i.day || ':' || case when i.day = today then 'today' else 'before' end
  from (
    -- added by the student
    select v.user_id, v.title, v.company, v.date as day, v.time as at, concat_ws(', ', nullif(v.mode, ''), nullif(v.place, '')) as place,
           '/interviews' as url, 'own:' || v.id as ref
    from public.interviews v
    union all
    -- date the student set on an outside job
    select t.user_id, t.job ->> 'title', t.job ->> 'company', t.interview_date, t.interview_time, null, '/applied-jobs', 'tracked:' || t.job_id
    from public.tracked_jobs t where t.interview_date is not null
    union all
    -- walk-in or online interview of a company job the student applied to, or said they are going to
    select s.user_id, j.title, j.company, j.walkin_date, j.walkin_from,
           case when j.interview_mode = 'online' then concat_ws(': ', 'Online', j.walkin_venue)
                else 'Walk-in: ' || coalesce(j.walkin_venue, j.office_address, j.city) || '. Open the job for the map' end,
           '/jobs/jn-' || j.id, 'job:' || j.id
    from (
      select a.job_id, a.student_id as user_id from public.job_applications a where a.status not in ('rejected', 'selected')
      union
      select r.job_id, r.student_id from public.walkin_rsvps r
    ) s join public.posted_jobs j on j.id = s.job_id
    where j.walkin_date is not null and j.status in ('approved', 'closed')
  ) i
  join public.profiles p on p.id = i.user_id
  where i.title is not null
    and ((i.day = today and (i.at is null or i.at > local_now::time))
      or (i.day = today + 1 and extract(hour from local_now) >= 15))
  on conflict (user_id, dedupe) do nothing;
  get diagnostics n = row_count;
  delete from public.notifications where created_at < now() - interval '90 days';
  return n;
end;
$$;
revoke all on function public.queue_interview_reminders(timestamptz) from public, anon, authenticated;
grant execute on function public.queue_interview_reminders(timestamptz) to service_role;

-- ======================================================================
-- 2. Messages from a company to its applicants
-- ======================================================================
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check check (kind in ('job', 'status', 'reminder', 'message'));

create table if not exists public.job_messages (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.posted_jobs (id) on delete cascade,
  sender uuid references auth.users (id) on delete set null,
  audience text not null check (audience in ('all', 'applied', 'shortlisted', 'interview', 'selected')),
  body text not null check (char_length(body) between 5 and 500),
  with_location boolean not null default false,
  recipients int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists job_messages_job_idx on public.job_messages (job_id, created_at desc);
alter table public.job_messages enable row level security;
revoke all on public.job_messages from anon, authenticated;
grant select on public.job_messages to authenticated;
drop policy if exists "company reads its messages" on public.job_messages;
create policy "company reads its messages" on public.job_messages for select to authenticated
  using (public.owns_job(job_id) or public.is_admin());

-- 'all' means everyone except "Not selected". At most 5 messages a day for one job.
create or replace function public.message_applicants(p_job uuid, p_audience text, p_body text, p_location boolean default false)
returns int language plpgsql security definer set search_path = '' as $$
declare
  j public.posted_jobs;
  msg uuid := gen_random_uuid();
  txt text := btrim(coalesce(p_body, ''));
  place text;
  n int;
begin
  if not (public.owns_job(p_job) or public.is_admin()) then raise exception 'Not allowed.'; end if;
  if p_audience not in ('all', 'applied', 'shortlisted', 'interview', 'selected') then raise exception 'Pick who gets the message.'; end if;
  if char_length(txt) < 5 then raise exception 'Write a message of at least 5 characters.'; end if;
  if char_length(txt) > 500 then raise exception 'Keep the message under 500 characters.'; end if;
  perform pg_advisory_xact_lock(hashtext('job_messages:' || p_job));
  if (select count(*) from public.job_messages where job_id = p_job and created_at > now() - interval '24 hours') >= 5 then
    raise exception 'You can send 5 messages a day for one job. Please try again tomorrow.';
  end if;
  select * into j from public.posted_jobs where id = p_job;
  if p_location then
    place := case when j.walkin_date >= public.today_ist() and j.interview_mode is distinct from 'online'
                  then coalesce(j.walkin_venue, j.office_address) else j.office_address end;
    place := coalesce(place, j.company || ', ' || j.city);
  end if;

  insert into public.notifications (user_id, kind, title, body, url, dedupe)
  select a.student_id, 'message', left('Message from ' || j.company, 120),
         txt || coalesce(' Location: ' || place || '. Open the job for the map and directions.', ''),
         '/jobs/jn-' || j.id, 'msg:' || msg
  from public.job_applications a
  join public.profiles p on p.id = a.student_id
  where a.job_id = p_job and (case when p_audience = 'all' then a.status <> 'rejected' else a.status = p_audience end)
  on conflict (user_id, dedupe) do nothing;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Nobody is in this list yet.'; end if;

  insert into public.job_messages (id, job_id, sender, audience, body, with_location, recipients)
  values (msg, p_job, auth.uid(), p_audience, txt, coalesce(p_location, false), n);
  return n;
end;
$$;
revoke all on function public.message_applicants(uuid, text, text, boolean) from public, anon;
grant execute on function public.message_applicants(uuid, text, text, boolean) to authenticated;
