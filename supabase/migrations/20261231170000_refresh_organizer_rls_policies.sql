-- Refresh organizer-only RLS policies using initplan-safe scalar subqueries.
-- Public result visibility and the absence of public INSERT permissions are unchanged.
drop policy if exists "Organizers can update registrations" on public.registrations;
drop policy if exists "Organizers can view registrations" on public.registrations;
drop policy if exists "Organizers can read site settings" on public.site_settings;
drop policy if exists "Organizers can update site settings" on public.site_settings;

create policy "Organizers can update registrations"
on public.registrations for update to authenticated
using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'organizer')
with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'organizer');

create policy "Organizers can view registrations"
on public.registrations for select to authenticated
using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'organizer');

create policy "Organizers can read site settings"
on public.site_settings for select to authenticated
using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'organizer');

create policy "Organizers can update site settings"
on public.site_settings for update to authenticated
using ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'organizer')
with check ((select (auth.jwt() -> 'app_metadata' ->> 'role')) = 'organizer');
