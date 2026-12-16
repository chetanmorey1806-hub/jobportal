-- JobNexa24: student activity for the admin panel (registration, logins, app opens, device).
-- Run once in Supabase: SQL Editor → New query → paste all of this → Run. Run AFTER employers.sql.
-- Safe to run again.
--
-- The website adds one row when someone registers, logs in, or opens the site/app (once a day per device).
-- Students and companies can only ADD their own rows; only admins can read them.

create table if not exists public.login_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('register', 'login', 'open')),
  device text check (char_length(device) <= 60),     -- Android phone, iPhone, Windows PC, …
  model text check (char_length(model) <= 60),       -- phone model when the browser shares it, e.g. SM-A525F
  browser text check (char_length(browser) <= 40),   -- Chrome, Safari, …
  app boolean not null default false,                -- true: opened from the installed app
  user_agent text check (char_length(user_agent) <= 400),
  created_at timestamptz not null default now()
);
create index if not exists login_events_user_idx on public.login_events (user_id, created_at desc);
create index if not exists login_events_time_idx on public.login_events (created_at desc);
alter table public.login_events enable row level security;

drop policy if exists "add own event" on public.login_events;
create policy "add own event" on public.login_events for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "admin reads events" on public.login_events;
create policy "admin reads events" on public.login_events for select to authenticated using (public.is_admin());
revoke update, delete on public.login_events from anon, authenticated;
revoke insert, select on public.login_events from anon;

-- "Android phone · SM-A525F · Chrome · App"
create or replace function public.device_label(e public.login_events) returns text
language sql immutable set search_path = '' as $$
  select nullif(concat_ws(' · ', e.device, e.model, e.browser, case when e.app then 'App' end), '');
$$;

-- Numbers for the top of the Students tab.
create or replace function public.admin_student_summary() returns json
language plpgsql stable security definer set search_path = '' as $$
declare today date := public.today_ist();
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return json_build_object(
    'total', (select count(*) from public.profiles),
    'today', (select count(*) from public.profiles where (created_at at time zone 'Asia/Kolkata')::date = today),
    'week', (select count(*) from public.profiles where (created_at at time zone 'Asia/Kolkata')::date > today - 7),
    'active_today', (select count(distinct e.user_id) from public.login_events e join public.profiles p on p.id = e.user_id
                     where (e.created_at at time zone 'Asia/Kolkata')::date = today),
    'logins_today', (select count(*) from public.login_events e join public.profiles p on p.id = e.user_id
                     where e.kind = 'login' and (e.created_at at time zone 'Asia/Kolkata')::date = today)
  );
end;
$$;

-- One row per student, newest first. p_q searches name, email, mobile and registration number.
create or replace function public.admin_students(p_q text default '', p_limit int default 50, p_offset int default 0)
returns table (
  id uuid, name text, reg_no text, email text, mobile text, qualification text, college text, passout_year text, city text,
  has_resume boolean, registered_at timestamptz, last_login_at timestamptz, last_seen_at timestamptz,
  logins bigint, reg_device text, last_device text, total bigint
) language plpgsql stable security definer set search_path = '' as $$
declare q text := '%' || lower(trim(coalesce(p_q, ''))) || '%';
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select p.id, p.name, p.reg_no, u.email::text, p.mobile, p.qualification, p.college, p.passout_year, p.city,
           p.resume_path is not null, p.created_at, u.last_sign_in_at,
           (select max(e.created_at) from public.login_events e where e.user_id = p.id),
           (select count(*) from public.login_events e where e.user_id = p.id and e.kind = 'login'),
           (select public.device_label(e) from public.login_events e where e.user_id = p.id and e.kind = 'register' order by e.created_at limit 1),
           (select public.device_label(e) from public.login_events e where e.user_id = p.id order by e.created_at desc limit 1),
           count(*) over ()
    from public.profiles p
    join auth.users u on u.id = p.id
    where q = '%%' or lower(p.name) like q or lower(u.email) like q or p.mobile like q or lower(coalesce(p.reg_no, '')) like q
    order by p.created_at desc
    limit least(greatest(p_limit, 1), 500) offset greatest(p_offset, 0);
end;
$$;

-- Every registration, login and app open of one student.
create or replace function public.admin_student_events(p_user uuid)
returns table (kind text, device text, created_at timestamptz, user_agent text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select e.kind, public.device_label(e), e.created_at, e.user_agent
    from public.login_events e where e.user_id = p_user
    order by e.created_at desc limit 200;
end;
$$;

revoke all on function public.admin_student_summary() from public, anon;
revoke all on function public.admin_students(text, int, int) from public, anon;
revoke all on function public.admin_student_events(uuid) from public, anon;
grant execute on function public.admin_student_summary() to authenticated;
grant execute on function public.admin_students(text, int, int) to authenticated;
grant execute on function public.admin_student_events(uuid) to authenticated;
