-- Public results directory for Proljetni Trč-Trk Tuzla 2027.
-- Apply only after reviewing the public-display consent wording and privacy notice.
alter table public.registrations
  add column if not exists public_results_opt_in boolean not null default false,
  add column if not exists public_display_name text,
  add column if not exists result_verified_at timestamptz;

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
