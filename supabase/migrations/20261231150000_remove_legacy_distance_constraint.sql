-- Remove an obsolete duplicate distance constraint left by the initial database setup.
-- The active registrations_distance_km_check constraint already enforces the
-- five official distances for LIVE and VIRTUAL (plus legacy VIRTUAL 3K rows).
-- This does not grant public INSERT access or open registration.
alter table public.registrations
  drop constraint if exists registrations_check;
