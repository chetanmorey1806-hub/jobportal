-- Job alerts, application status notifications and interview reminders.
-- Run once in Supabase > SQL Editor, after employers.sql, walkin.sql and online-interview.sql. Safe to run again.
--
-- How it works: triggers below write rows into public.notifications (shown under the bell in the app).
-- api/deliver.js then sends the new rows to the student's phone (web push) and email.

-- ---------- What each student wants ----------
create table if not exists public.notification_prefs (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  alerts_on boolean not null default true,
  cities text[] not null default '{}' check (cardinality(cities) <= 10 and char_length(array_to_string(cities, ',')) <= 400),
  categories text[] not null default '{}' check (cardinality(categories) <= 20 and char_length(array_to_string(categories, ',')) <= 800),
  level text not null default 'any' check (level in ('any', 'fresher', 'experienced')),
  email_on boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.notification_prefs enable row level security;
drop policy if exists "own prefs" on public.notification_prefs;
create policy "own prefs" on public.notification_prefs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.notification_prefs from anon;
grant select, insert, update, delete on public.notification_prefs to authenticated;

-- ---------- Phones and browsers that allowed notifications ----------
create table if not exists public.push_subscriptions (
  endpoint text primary key check (endpoint like 'https://%' and char_length(endpoint) <= 1000),
  user_id uuid not null references public.profiles (id) on delete cascade,
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated; -- only through the functions below

-- One phone belongs to the student who is logged in on it now.
create or replace function public.save_push(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'Only student accounts get notifications.'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values (p_endpoint, uid, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, created_at = now();
  -- Keep the 10 newest devices per student.
  delete from public.push_subscriptions where user_id = uid and endpoint not in (
    select s.endpoint from public.push_subscriptions s where s.user_id = uid order by s.created_at desc limit 10);
end;
$$;
create or replace function public.remove_push(p_endpoint text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;
revoke all on function public.save_push(text, text, text) from public, anon;
revoke all on function public.remove_push(text) from public, anon;
grant execute on function public.save_push(text, text, text) to authenticated;
grant execute on function public.remove_push(text) to authenticated;

-- ---------- Notifications ----------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('job', 'status', 'reminder')),
  title text not null,
  body text not null default '',
  url text not null default '/notifications',
  dedupe text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  pushed_at timestamptz,
  emailed_at timestamptz,
  unique (user_id, dedupe)
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);
create index if not exists notifications_created_idx on public.notifications (created_at);
alter table public.notifications enable row level security;
drop policy if exists "own notifications" on public.notifications;
create policy "own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.notifications from anon;
revoke insert, update, delete, truncate on public.notifications from authenticated;
grant select on public.notifications to authenticated;

create or replace function public.mark_notifications_read() returns void
language sql security definer set search_path = '' as $$
  update public.notifications set read_at = now() where user_id = auth.uid() and read_at is null;
$$;
revoke all on function public.mark_notifications_read() from public, anon;
grant execute on function public.mark_notifications_read() to authenticated;

-- ---------- 1. Job alerts: a job was approved ----------
-- An error here is only logged: it must never stop the admin from approving a job.
create or replace function public.notify_job_live() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status <> 'approved' or new.last_date < public.today_ist() then return null; end if;
  if tg_op = 'UPDATE' and old.status = 'approved' then return null; end if;
  begin
    insert into public.notifications (user_id, kind, title, body, url, dedupe)
    select p.user_id, 'job', 'New job: ' || new.title,
           concat_ws(' · ', new.company, new.city, new.type, case when new.min_exp = 0 then 'Freshers can apply' end),
           '/jobs/jn-' || new.id, 'job:' || new.id
    from public.notification_prefs p
    where p.alerts_on
      and (cardinality(p.categories) = 0 or new.category = any (p.categories))
      and (p.level = 'any' or (p.level = 'fresher') = (new.min_exp = 0))
      and (cardinality(p.cities) = 0 or new.mode = 'Remote' or exists (
        select 1 from unnest(p.cities) c where trim(c) <> '' and position(lower(trim(c)) in lower(new.city)) > 0))
    on conflict (user_id, dedupe) do nothing;
  exception when others then raise warning 'notify_job_live: %', sqlerrm;
  end;
  return null;
end;
$$;
revoke all on function public.notify_job_live() from public, anon, authenticated;
drop trigger if exists notify_job_live on public.posted_jobs;
create trigger notify_job_live after insert or update of status on public.posted_jobs
  for each row execute function public.notify_job_live();

-- ---------- 2. Application status: shortlisted, interview, selected ----------
-- "Not selected" sends nothing; the student sees it under Applied jobs.
create or replace function public.notify_app_status() returns trigger
language plpgsql security definer set search_path = '' as $$
declare j public.posted_jobs;
begin
  if new.status = old.status or new.status not in ('shortlisted', 'interview', 'selected') then return null; end if;
  begin
    select * into j from public.posted_jobs where id = new.job_id;
    insert into public.notifications (user_id, kind, title, body, url, dedupe)
    values (new.student_id, 'status',
      case new.status when 'shortlisted' then 'You are shortlisted!' when 'interview' then 'You are called for an interview!' else 'Congratulations, you are selected!' end,
      j.title || ' at ' || j.company || '.' ||
        case when new.status = 'interview' and j.walkin_date >= public.today_ist()
          then ' ' || to_char(j.walkin_date, 'FMDD Mon YYYY') || coalesce(', ' || to_char(j.walkin_from, 'FMHH12:MI AM'), '') || coalesce('. ' || j.walkin_venue, '')
          else ' The company will contact you.' end,
      '/applied-jobs', 'status:' || new.job_id || ':' || new.status)
    on conflict (user_id, dedupe) do nothing;
  exception when others then raise warning 'notify_app_status: %', sqlerrm;
  end;
  return null;
end;
$$;
revoke all on function public.notify_app_status() from public, anon, authenticated;
drop trigger if exists notify_app_status on public.job_applications;
create trigger notify_app_status after update of status on public.job_applications
  for each row execute function public.notify_app_status();

-- ---------- 3. Interview reminders (called by api/deliver.js, morning and evening) ----------
-- Morning: interviews later today. From 3 pm: interviews tomorrow as well.
-- p_now is only for testing.
create or replace function public.queue_interview_reminders(p_now timestamptz default now()) returns int
language plpgsql security definer set search_path = '' as $$
declare
  local_now timestamp := p_now at time zone 'Asia/Kolkata';
  today date := (p_now at time zone 'Asia/Kolkata')::date;
  n int;
begin
  insert into public.notifications (user_id, kind, title, body, url, dedupe)
  select i.user_id, 'reminder',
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
    -- walk-in or online interview of a company job the student applied to
    select a.student_id, j.title, j.company, j.walkin_date, j.walkin_from,
           concat_ws(': ', case when j.interview_mode = 'online' then 'Online' else 'Walk-in' end, j.walkin_venue),
           '/jobs/jn-' || j.id, 'job:' || j.id
    from public.job_applications a join public.posted_jobs j on j.id = a.job_id
    where j.walkin_date is not null and a.status not in ('rejected', 'selected') and j.status in ('approved', 'closed')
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

-- ---------- Sending (server only, service_role key) ----------
-- Each function marks rows as sent and returns them in one step, so two calls never send the same one twice.
-- Reminders older than 12 hours and other news older than 2 days are not sent any more.
create or replace function public.claim_pushes(p_limit int default 200)
returns table (id uuid, kind text, title text, body text, url text, subs json)
language sql security definer set search_path = '' as $$
  with picked as (
    select n.id from public.notifications n
    where n.pushed_at is null
      and n.created_at > now() - case when n.kind = 'reminder' then interval '12 hours' else interval '2 days' end
      and exists (select 1 from public.push_subscriptions s where s.user_id = n.user_id)
    order by (n.kind = 'job'), n.created_at
    limit p_limit for update skip locked
  ), done as (
    update public.notifications n set pushed_at = now() from picked where n.id = picked.id returning n.*
  )
  select d.id, d.kind, d.title, d.body, d.url,
    (select json_agg(json_build_object('endpoint', s.endpoint, 'keys', json_build_object('p256dh', s.p256dh, 'auth', s.auth)))
     from public.push_subscriptions s where s.user_id = d.user_id)
  from done d;
$$;

-- Status and reminders go out at once. Job alerts wait for the scheduled run (p_jobs = true), which puts
-- all of a student's new jobs in one email. p_daily keeps the total under the mail provider's daily limit.
create or replace function public.claim_emails(p_jobs boolean default false, p_limit int default 100, p_daily int default 300)
returns table (id uuid, user_id uuid, kind text, title text, body text, url text, email text, name text)
language plpgsql security definer set search_path = '' as $$
declare room int;
begin
  perform pg_advisory_xact_lock(724001);
  select p_daily - count(distinct case when x.kind = 'job' then x.user_id::text || x.emailed_at::text else x.id::text end) into room
  from public.notifications x where x.emailed_at > now() - interval '24 hours';
  return query
  with due as (
    select n.id, n.user_id, n.kind, n.created_at,
      case when n.kind = 'job' then n.user_id::text else n.id::text end as mail
    from public.notifications n
    left join public.notification_prefs f on f.user_id = n.user_id
    where n.emailed_at is null and coalesce(f.email_on, true) and (p_jobs or n.kind <> 'job')
      and n.created_at > now() - case when n.kind = 'reminder' then interval '12 hours' else interval '2 days' end
  ), mails as (
    select d.mail from due d group by d.mail order by bool_and(d.kind = 'job'), min(d.created_at)
    limit greatest(least(p_limit, room), 0)
  ), done as (
    update public.notifications n set emailed_at = now() from due d
    where n.id = d.id and d.mail in (select m.mail from mails m) returning n.*
  )
  select d.id, d.user_id, d.kind, d.title, d.body, d.url, u.email::text, p.name
  from done d join auth.users u on u.id = d.user_id join public.profiles p on p.id = d.user_id;
end;
$$;

-- An email failed: let the next run try again.
create or replace function public.release_emails(p_ids uuid[]) returns void
language sql security definer set search_path = '' as $$
  update public.notifications set emailed_at = null where id = any (p_ids);
$$;

revoke all on function public.queue_interview_reminders(timestamptz) from public, anon, authenticated;
revoke all on function public.claim_pushes(int) from public, anon, authenticated;
revoke all on function public.claim_emails(boolean, int, int) from public, anon, authenticated;
revoke all on function public.release_emails(uuid[]) from public, anon, authenticated;
grant execute on function public.queue_interview_reminders(timestamptz) to service_role;
grant execute on function public.claim_pushes(int) to service_role;
grant execute on function public.claim_emails(boolean, int, int) to service_role;
grant execute on function public.release_emails(uuid[]) to service_role;
grant select, delete on public.push_subscriptions to service_role;
