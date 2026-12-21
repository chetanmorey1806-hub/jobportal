-- 1. Interview experiences: students share what was asked; admin approves before anyone sees them.
-- 2. Invite friends: a link with the student's registration number; the profile shows how many joined.
-- Run once in Supabase > SQL Editor, after free-access.sql and reviews.sql. Safe to run again.

-- ======================================================================
-- 1. Interview experiences
-- ======================================================================
create table if not exists public.interview_experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  company text not null check (char_length(company) between 2 and 80),
  role text not null check (char_length(role) between 2 and 100),
  city text check (char_length(city) <= 60),
  interview_month date,
  rounds int not null check (rounds between 1 and 10),
  result text not null check (result in ('selected', 'rejected', 'waiting', 'not_said')),
  difficulty int not null check (difficulty between 1 and 3),
  questions text not null check (char_length(questions) between 30 and 3000),
  tips text check (char_length(tips) <= 1000),
  show_name boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reject_reason text check (char_length(reject_reason) <= 300),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index if not exists interview_experiences_live_idx on public.interview_experiences (status, created_at desc);
create index if not exists interview_experiences_user_idx on public.interview_experiences (user_id);
alter table public.interview_experiences enable row level security;
revoke all on public.interview_experiences from anon, authenticated;
grant select on public.interview_experiences to authenticated;
drop policy if exists "own experiences" on public.interview_experiences;
create policy "own experiences" on public.interview_experiences for select to authenticated using (user_id = (select auth.uid()));

-- A student shares an experience. It waits for the admin. At most 3 a day.
create or replace function public.save_experience(
  p_company text, p_role text, p_city text, p_month date, p_rounds int, p_result text,
  p_difficulty int, p_questions text, p_tips text, p_show_name boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); new_id uuid;
begin
  if uid is null then raise exception 'Please log in again.'; end if;
  if not exists (select 1 from public.profiles where id = uid) then raise exception 'Only student accounts can share experiences.'; end if;
  if (select count(*) from public.interview_experiences where user_id = uid and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'You can share 3 experiences a day. Please try again tomorrow.';
  end if;
  if p_month > public.today_ist() then raise exception 'The interview month cannot be in the future.'; end if;
  insert into public.interview_experiences (user_id, company, role, city, interview_month, rounds, result, difficulty, questions, tips, show_name)
  values (uid, btrim(p_company), btrim(p_role), nullif(btrim(p_city), ''), date_trunc('month', p_month)::date, p_rounds, p_result,
          p_difficulty, btrim(p_questions), nullif(btrim(p_tips), ''), coalesce(p_show_name, false))
  returning id into new_id;
  return new_id;
end;
$$;
revoke all on function public.save_experience(text, text, text, date, int, text, int, text, text, boolean) from public, anon;
grant execute on function public.save_experience(text, text, text, date, int, text, int, text, text, boolean) to authenticated;

create or replace function public.delete_my_experience(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.interview_experiences where id = p_id and user_id = auth.uid();
$$;
revoke all on function public.delete_my_experience(uuid) from public, anon;
grant execute on function public.delete_my_experience(uuid) to authenticated;

-- Approved experiences for everyone. p_company matches part of the company name.
create or replace function public.public_experiences(p_company text default '', p_q text default '', p_limit int default 20, p_offset int default 0)
returns table (id uuid, company text, role text, city text, interview_month date, rounds int, result text, difficulty int,
               questions text, tips text, author text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select e.id, e.company, e.role, e.city, e.interview_month, e.rounds, e.result, e.difficulty, e.questions, e.tips,
         case when e.show_name then public.review_name(p.name) else 'A JobNexa24 student' end, e.created_at
  from public.interview_experiences e join public.profiles p on p.id = e.user_id
  where e.status = 'approved'
    and (coalesce(btrim(p_company), '') = '' or e.company ilike '%' || btrim(p_company) || '%')
    and (coalesce(btrim(p_q), '') = '' or concat_ws(' ', e.company, e.role, e.city, e.questions, e.tips) ilike '%' || btrim(p_q) || '%')
  order by e.created_at desc
  limit least(greatest(coalesce(p_limit, 20), 1), 50) offset greatest(coalesce(p_offset, 0), 0);
$$;
revoke all on function public.public_experiences(text, text, int, int) from public;
grant execute on function public.public_experiences(text, text, int, int) to anon, authenticated;

-- How many approved experiences one company has (for the link on job pages).
create or replace function public.experience_count(p_company text) returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.interview_experiences
  where status = 'approved' and lower(company) = lower(btrim(p_company));
$$;
revoke all on function public.experience_count(text) from public;
grant execute on function public.experience_count(text) to anon, authenticated;

-- Admin
create or replace function public.admin_experiences(p_status text default 'pending')
returns table (id uuid, company text, role text, city text, interview_month date, rounds int, result text, difficulty int,
               questions text, tips text, show_name boolean, status text, reject_reason text, created_at timestamptz,
               student text, reg_no text, email text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select e.id, e.company, e.role, e.city, e.interview_month, e.rounds, e.result, e.difficulty, e.questions, e.tips,
           e.show_name, e.status, e.reject_reason, e.created_at, p.name, p.reg_no, u.email::text
    from public.interview_experiences e
    join public.profiles p on p.id = e.user_id
    join auth.users u on u.id = e.user_id
    where e.status = p_status
    order by case when p_status = 'pending' then e.created_at end asc, e.created_at desc
    limit 200;
end;
$$;
revoke all on function public.admin_experiences(text) from public, anon;
grant execute on function public.admin_experiences(text) to authenticated;

create or replace function public.admin_experience_count() returns int
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then return 0; end if;
  return (select count(*) from public.interview_experiences where status = 'pending');
end;
$$;
revoke all on function public.admin_experience_count() from public, anon;
grant execute on function public.admin_experience_count() to authenticated;

create or replace function public.admin_set_experience(p_id uuid, p_status text, p_reason text default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  if p_status not in ('approved', 'rejected', 'pending') then raise exception 'Unknown status.'; end if;
  update public.interview_experiences
  set status = p_status, reviewed_at = now(),
      reject_reason = case when p_status = 'rejected' then left(nullif(btrim(p_reason), ''), 300) end
  where id = p_id;
end;
$$;
revoke all on function public.admin_set_experience(uuid, text, text) from public, anon;
grant execute on function public.admin_set_experience(uuid, text, text) to authenticated;

create or replace function public.admin_delete_experience(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  delete from public.interview_experiences where id = p_id;
end;
$$;
revoke all on function public.admin_delete_experience(uuid) from public, anon;
grant execute on function public.admin_delete_experience(uuid) to authenticated;

-- ======================================================================
-- 2. Invite friends
-- ======================================================================
alter table public.profiles add column if not exists referred_by uuid references public.profiles (id) on delete set null;
create index if not exists profiles_referred_by_idx on public.profiles (referred_by);

-- A new student links the registration number from the invite link once, within 7 days of signing up.
-- Returns true when it was linked. A wrong or own code is ignored quietly.
create or replace function public.claim_referral(p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); inviter uuid;
begin
  if uid is null then return false; end if;
  select id into inviter from public.profiles where reg_no = upper(btrim(p_code));
  if inviter is null or inviter = uid then return false; end if;
  update public.profiles set referred_by = inviter
  where id = uid and referred_by is null and created_at > now() - interval '7 days';
  return found;
end;
$$;
revoke all on function public.claim_referral(text) from public, anon;
grant execute on function public.claim_referral(text) to authenticated;

-- How many friends joined with my link.
create or replace function public.my_referrals() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.profiles where referred_by = auth.uid();
$$;
revoke all on function public.my_referrals() from public, anon;
grant execute on function public.my_referrals() to authenticated;
