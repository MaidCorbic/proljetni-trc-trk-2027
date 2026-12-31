-- Improve organizer RLS policy evaluation without changing access rules.
-- Public INSERT remains unavailable; registration stays closed.
drop policy if exists "Organizers can view registrations" on public.registrations;
create policy "Organizers can view registrations"
on public.registrations for select to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

drop policy if exists "Organizers can update registrations" on public.registrations;
create policy "Organizers can update registrations"
on public.registrations for update to authenticated
using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer')
with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'organizer');

-- Intentionally do not create an INSERT policy or grant INSERT to anon/authenticated.
