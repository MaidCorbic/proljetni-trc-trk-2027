-- Keep the rate-limit table inaccessible to API roles; the owner-rights helper
-- function performs the narrowly scoped atomic update.
alter table private.gps_upload_rate_limits enable row level security;
revoke all on private.gps_upload_rate_limits from public, anon, authenticated;
revoke all on function private.trctrk_claim_gps_upload(uuid) from public, anon;
grant execute on function private.trctrk_claim_gps_upload(uuid) to authenticated;
alter function public.trctrk_claim_gps_upload() security invoker;
revoke all on function public.trctrk_claim_gps_upload() from public, anon;
grant execute on function public.trctrk_claim_gps_upload() to authenticated;
