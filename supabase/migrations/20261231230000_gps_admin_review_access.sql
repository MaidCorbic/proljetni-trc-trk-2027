-- Organizer-only GPS evidence review and private-object access.
drop policy if exists "Organizers can review GPS evidence" on public.gps_evidence;
create policy "Organizers can review GPS evidence"
on public.gps_evidence for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

drop policy if exists "Organizers can read private GPS evidence" on storage.objects;
create policy "Organizers can read private GPS evidence"
on storage.objects for select to authenticated
using (
  bucket_id = 'gps-evidence'
  and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer'
);

comment on policy "Organizers can review GPS evidence" on public.gps_evidence is
'Only authenticated users with app_metadata.role=organizer can review GPS submission metadata.';

drop policy if exists "Organizers can update GPS review status" on public.gps_evidence;
create policy "Organizers can update GPS review status"
on public.gps_evidence for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

-- RLS policies require table privileges; the policies above still restrict rows to organizers.
grant select, update on public.gps_evidence to authenticated;

-- The public RPC is invoker-rights; the private implementation owns the rate-limit table.
grant usage on schema private to authenticated;
alter function public.trctrk_claim_gps_upload() security invoker;
