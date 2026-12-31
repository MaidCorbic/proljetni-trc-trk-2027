-- Allow all five planned event distances in both LIVE and VIRTUAL formats.
-- Preserve legacy VIRTUAL 3 km rows, if any, so existing data remains valid.
alter table public.registrations
  drop constraint if exists registrations_distance_km_check;

alter table public.registrations
  add constraint registrations_distance_km_check
  check (
    (category = 'live' and distance_km in (5,10,15,21,42)) or
    (category = 'virtual' and distance_km in (3,5,10,15,21,42))
  );
