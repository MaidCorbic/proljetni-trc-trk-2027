-- Keep public maintenance checks functional without exposing admin metadata.
grant select (setting_key, maintenance_enabled)
on table public.site_settings to anon;

-- Public results expose only opted-in, verified rows and fields.
-- SECURITY INVOKER ensures the view respects the underlying registrations RLS policy.
alter view public.public_results set (security_invoker = true);

-- Remove broad default privileges from the public view.
revoke all on table public.public_results from anon, authenticated;
grant select on table public.public_results to anon;

-- Grant only the fields needed by the filtered public-results view.
grant select (
  id,
  public_display_name,
  city,
  category,
  distance_km,
  registration_status,
  result_verified_at,
  public_results_opt_in
)
on table public.registrations to anon;
