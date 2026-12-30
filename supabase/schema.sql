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
    (category = 'live' and distance_km = 5) or
    (category = 'virtual' and distance_km in (3,5,10))
  ),
  shipping_address text,
  rules_consent boolean not null default false check (rules_consent = true),
  privacy_consent boolean not null default false check (privacy_consent = true),
  guardian_consent boolean not null default false check (guardian_consent = true),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','refunded')),
  registration_status text not null default 'pending' check (registration_status in ('pending','confirmed','verified','rejected')),
  result_proof_url text,
  medal_status text not null default 'not_ready' check (medal_status in ('not_ready','ready','sent','collected')),
  created_at timestamptz not null default now()
);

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
