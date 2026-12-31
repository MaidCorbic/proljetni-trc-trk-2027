-- Align database distance validation with the five published event distances.
-- LIVE and VIRTUAL both accept 5K, 10K, 15K, 21K and 42K only.
-- Existing legacy 3K rows, if any, are not deleted; future writes must use official distances.
alter table public.registrations
  drop constraint if exists registrations_distance_km_check;

alter table public.registrations
  add constraint registrations_distance_km_check
  check (
    category in ('live', 'virtual')
    and distance_km in (5, 10, 15, 21, 42)
  );