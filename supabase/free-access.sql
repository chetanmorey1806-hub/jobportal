-- JobNexa24: free unlimited applications + registration numbers (JN2401, JN2402, ...)
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste all of this → Run.
-- Safe to run again: nothing is duplicated.

-- ======================================================================
-- 1. Unlimited free applications
-- ======================================================================
-- Same function as before, but the free limit now lives in one number.
-- free_limit = 0 means no limit (every student applies to as many jobs as they like).
-- To bring the paid plan back later: change 0 to 5 below, run this file again,
-- and set SUBSCRIPTION_ENABLED = true in src/config.js.
create or replace function public.apply_direct(
  p_job_id text, p_mobile text, p_note text, p_interview_date date, p_interview_time time
) returns text language plpgsql security definer set search_path = '' as $$
declare
  free_limit constant int := 0;   -- 0 = unlimited. Paid plan later: 5
  uid uuid := auth.uid();
  is_premium boolean;
  used int;
  chosen text;
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  perform pg_advisory_xact_lock(hashtext(uid::text)); -- two taps at once cannot apply twice
  if exists (select 1 from public.applications where user_id = uid and job_id = p_job_id) then
    raise exception 'You have already applied to this job.';
  end if;
  select exists (select 1 from public.subscriptions where user_id = uid and ends_at > now()) into is_premium;
  if free_limit > 0 and not is_premium then
    select count(*) into used from public.applications where user_id = uid and plan = 'free';
    if used >= free_limit then raise exception 'LIMIT'; end if;
  end if;
  chosen := case when is_premium then 'premium' else 'free' end;
  insert into public.applications (user_id, job_id, plan, mobile, note, interview_date, interview_time)
  values (uid, p_job_id, chosen, p_mobile, nullif(p_note, ''), p_interview_date, p_interview_time);
  return chosen;
end;
$$;
revoke all on function public.apply_direct(text, text, text, date, time) from public, anon;
grant execute on function public.apply_direct(text, text, text, date, time) to authenticated;

-- ======================================================================
-- 2. Registration numbers: JN2401, JN2402, ... JN2499, JN24100, ...
-- ======================================================================
alter table public.profiles add column if not exists reg_no text unique;
create sequence if not exists public.reg_no_seq;

-- "JN24" + the number, at least two digits (1 → JN2401, 25 → JN2425, 100 → JN24100).
create or replace function public.next_reg_no() returns text
language sql volatile security definer set search_path = '' as $$
  select 'JN24' || case when n < 10 then '0' || n::text else n::text end
  from (select nextval('public.reg_no_seq') as n) s;
$$;
revoke all on function public.next_reg_no() from public, anon, authenticated;

-- Students who registered before today get numbers in the order they signed up.
do $$
declare r record;
begin
  for r in select id from public.profiles where reg_no is null order by created_at, id loop
    update public.profiles set reg_no = public.next_reg_no() where id = r.id;
  end loop;
end $$;

-- Every new student gets the next number automatically when the account is created.
create or replace function public.set_reg_no() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.reg_no is null then new.reg_no := public.next_reg_no(); end if;
  return new;
end;
$$;
drop trigger if exists profiles_reg_no on public.profiles;
create trigger profiles_reg_no before insert on public.profiles
  for each row execute function public.set_reg_no();

-- Students can read their number but never change it
-- (profiles only allows updates to the columns listed in schema.sql, and reg_no is not one of them).

-- Check: shows every student with their number
select reg_no, name, created_at from public.profiles order by created_at;
