-- Proljetni Trč-Trk Tuzla 2027
-- Run in Supabase SQL Editor. Review all legal/privacy requirements before opening registration.
create extension if not exists pgcrypto;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (char_length(email) <= 160),
  city text not null check (char_length(city) between 2 and 80),
  birth_year integer not null check (birth_year between 1900 and 2026),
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

-- Public can submit a registration only. No public SELECT, UPDATE or DELETE.
drop policy if exists "Anyone can submit a registration" on public.registrations;
create policy "Anyone can submit a registration"
on public.registrations for insert to anon, authenticated
with check (
  rules_consent = true
  and privacy_consent = true
  and guardian_consent = true
  and registration_status = 'pending'
  and payment_status = 'pending'
  and medal_status = 'not_ready'
  and result_proof_url is null
);

-- Only users whose trusted app_metadata role is organizer can read/update.
-- Set role via Supabase dashboard/admin tooling; do not use user_metadata.
drop policy if exists "Organizers can view registrations" on public.registrations;
create policy "Organizers can view registrations"
on public.registrations for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

drop policy if exists "Organizers can update registrations" on public.registrations;
create policy "Organizers can update registrations"
on public.registrations for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

grant insert on public.registrations to anon, authenticated;
grant select, update on public.registrations to authenticated;

-- Important: do not grant public read access. Keep result-proof files private
-- and use a separate authenticated upload workflow before accepting uploads.