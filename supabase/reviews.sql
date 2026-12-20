-- Student reviews of JobNexa24 (star rating + short comment).
-- Run once in Supabase > SQL Editor, after schema.sql, free-access.sql and employers.sql. Safe to run again.
--
-- One review per student; saving again updates it. Only student accounts can review.
-- Everyone (even logged out) sees the average and the visible reviews, with first name only.
-- The admin can hide or delete a review from Admin panel > Reviews.

create table if not exists public.app_reviews (
  user_id uuid primary key references auth.users (id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.app_reviews enable row level security;
-- Students may read their own review. Every write goes through the functions below.
drop policy if exists "own review read" on public.app_reviews;
create policy "own review read" on public.app_reviews for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.app_reviews from anon, authenticated;

-- "Asha P." from "Asha Patil"
create or replace function public.review_name(p_name text) returns text
language sql immutable set search_path = '' as $$
  select case
    when coalesce(trim(p_name), '') = '' then 'Student'
    when array_length(regexp_split_to_array(trim(p_name), '\s+'), 1) = 1 then initcap(trim(p_name))
    else initcap((regexp_split_to_array(trim(p_name), '\s+'))[1]) || ' ' || upper(left((regexp_split_to_array(trim(p_name), '\s+'))[2], 1)) || '.'
  end;
$$;

-- Save or update my review.
create or replace function public.save_review(p_rating int, p_comment text default '') returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Please log in to write a review.'; end if;
  if not exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'Only student accounts can write a review.';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then raise exception 'Choose 1 to 5 stars.'; end if;
  if char_length(coalesce(p_comment, '')) > 1000 then raise exception 'Please keep the review under 1000 characters.'; end if;
  insert into public.app_reviews (user_id, rating, comment)
  values (auth.uid(), p_rating, trim(coalesce(p_comment, '')))
  on conflict (user_id) do update
    set rating = excluded.rating, comment = excluded.comment, updated_at = now();
end;
$$;
revoke all on function public.save_review(int, text) from public, anon;
grant execute on function public.save_review(int, text) to authenticated;

create or replace function public.delete_my_review() returns void
language sql security definer set search_path = '' as $$
  delete from public.app_reviews where user_id = auth.uid();
$$;
revoke all on function public.delete_my_review() from public, anon;
grant execute on function public.delete_my_review() to authenticated;

-- Average, count and how many of each star (visible reviews only). Open to everyone.
create or replace function public.review_summary() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'count', count(*),
    'avg', coalesce(round(avg(rating)::numeric, 1), 0),
    'stars', json_build_array(
      count(*) filter (where rating = 5), count(*) filter (where rating = 4), count(*) filter (where rating = 3),
      count(*) filter (where rating = 2), count(*) filter (where rating = 1))
  )
  from public.app_reviews where not hidden;
$$;
revoke all on function public.review_summary() from public;
grant execute on function public.review_summary() to anon, authenticated;

-- Visible reviews that have a comment, newest first. First name + initial only.
drop function if exists public.public_reviews(int, int);
create function public.public_reviews(p_limit int default 20, p_offset int default 0)
returns table (name text, city text, rating smallint, comment text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select public.review_name(p.name), nullif(trim(p.city), ''), r.rating, r.comment, r.updated_at
  from public.app_reviews r
  join public.profiles p on p.id = r.user_id
  where not r.hidden and r.comment <> ''
  order by r.updated_at desc
  limit least(greatest(coalesce(p_limit, 20), 1), 100) offset greatest(coalesce(p_offset, 0), 0);
$$;
revoke all on function public.public_reviews(int, int) from public;
grant execute on function public.public_reviews(int, int) to anon, authenticated;

-- Admin: every review with full student details. p_filter: '' all | 'hidden' | '1'..'5' stars.
drop function if exists public.admin_reviews(text, text, int, int);
create function public.admin_reviews(p_q text default '', p_filter text default '', p_limit int default 50, p_offset int default 0)
returns table (user_id uuid, name text, reg_no text, email text, mobile text, city text,
               rating smallint, comment text, hidden boolean, created_at timestamptz, updated_at timestamptz, total bigint)
language plpgsql stable security definer set search_path = '' as $$
declare
  q text := '%' || lower(coalesce(trim(p_q), '')) || '%';
  f text := coalesce(p_filter, '');
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  return query
    select r.user_id, p.name, p.reg_no, u.email::text, p.mobile, p.city,
           r.rating, r.comment, r.hidden, r.created_at, r.updated_at, count(*) over ()
    from public.app_reviews r
    join public.profiles p on p.id = r.user_id
    join auth.users u on u.id = r.user_id
    where (f = '' or (f = 'hidden' and r.hidden) or (f ~ '^[1-5]$' and r.rating = f::int))
      and (coalesce(trim(p_q), '') = '' or lower(concat_ws(' ', p.name, p.mobile, u.email, p.reg_no, r.comment)) like q)
    order by r.updated_at desc
    limit least(greatest(coalesce(p_limit, 50), 1), 500) offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
revoke all on function public.admin_reviews(text, text, int, int) from public, anon;
grant execute on function public.admin_reviews(text, text, int, int) to authenticated;

create or replace function public.admin_set_review_hidden(p_user uuid, p_hidden boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  update public.app_reviews set hidden = coalesce(p_hidden, false) where user_id = p_user;
end;
$$;
revoke all on function public.admin_set_review_hidden(uuid, boolean) from public, anon;
grant execute on function public.admin_set_review_hidden(uuid, boolean) to authenticated;

create or replace function public.admin_delete_review(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Not allowed.'; end if;
  delete from public.app_reviews where user_id = p_user;
end;
$$;
revoke all on function public.admin_delete_review(uuid) from public, anon;
grant execute on function public.admin_delete_review(uuid) to authenticated;
