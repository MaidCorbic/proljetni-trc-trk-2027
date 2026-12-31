-- Proljetni Trč-Trk Tuzla 2027
-- Database is provisioned, but public registration remains CLOSED.
create extension if not exists pgcrypto;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 160),
  city text not null check (char_length(city) between 2 and 80),
  birth_year integer not null check (birth_year between 1900 and 2027),
  category text not null check (category in ('live','virtual')),
  distance_km integer not null check (
    (category = 'live' and distance_km in (5,10,15,21,42)) or
    -- Keep 3 km only for compatibility with any legacy VIRTUAL records.
    (category = 'virtual' and distance_km in (3,5,10,15,21,42))
  ),
  shipping_address text,
  rules_consent boolean not null default false check (rules_consent = true),
  privacy_consent boolean not null default false check (privacy_consent = true),
  guardian_consent boolean not null default false,
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','refunded')),
  registration_status text not null default 'pending' check (registration_status in ('pending','confirmed','verified','rejected')),
  result_proof_url text,
  medal_status text not null default 'not_ready' check (medal_status in ('not_ready','ready','sent','collected')),
  created_at timestamptz not null default now()
);

alter table public.registrations
  add column if not exists public_results_opt_in boolean not null default false,
  add column if not exists public_display_name text,
  add column if not exists result_verified_at timestamptz;

comment on column public.registrations.guardian_consent is
  'True only when guardian consent is applicable and has been obtained; false otherwise.';

alter table public.registrations enable row level security;
revoke all on table public.registrations from anon, authenticated;
grant select, update on table public.registrations to authenticated;

drop policy if exists "Anyone can submit a registration" on public.registrations;
drop policy if exists "Organizers can view registrations" on public.registrations;
drop policy if exists "Organizers can update registrations" on public.registrations;

create policy "Organizers can view registrations"
on public.registrations for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

create policy "Organizers can update registrations"
on public.registrations for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

-- Intentionally no INSERT policy and no INSERT grant for anon/authenticated.
-- Registration can only be opened after a separate reviewed migration.


-- Public results directory: expose only verified finishers who explicitly opted in.
-- The public alias is separate from the private registration name/email.
drop policy if exists "Public can view opted-in verified results" on public.registrations;
create policy "Public can view opted-in verified results"
on public.registrations for select to anon
using (registration_status = 'verified' and public_results_opt_in = true);

grant select (id, public_display_name, city, category, distance_km, registration_status, result_verified_at)
on public.registrations to anon;

create or replace view public.public_results
with (security_invoker = true)
as
select id, public_display_name, city, category, distance_km, registration_status, result_verified_at
from public.registrations
where registration_status = 'verified'
  and public_results_opt_in = true
  and public_display_name is not null
  and char_length(trim(public_display_name)) between 2 and 60;

grant select on public.public_results to anon;
