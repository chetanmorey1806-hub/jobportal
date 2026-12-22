-- Lets students choose "Pursuing" (still studying) as their passing year.
-- Run once in Supabase > SQL Editor. Safe to run again.
alter table public.profiles drop constraint if exists profiles_passout_year_check;
alter table public.profiles add constraint profiles_passout_year_check
  check (passout_year ~ '^(19|20)[0-9]{2}$' or passout_year = 'Pursuing');
