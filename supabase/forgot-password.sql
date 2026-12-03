-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It lets the forgot-password page show "This email is not registered" in red.
-- (The same function is also at the end of schema.sql for new projects.)
create or replace function public.email_registered(p_email text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users where lower(email) = lower(trim(p_email)));
$$;
revoke all on function public.email_registered(text) from public;
grant execute on function public.email_registered(text) to anon, authenticated;
