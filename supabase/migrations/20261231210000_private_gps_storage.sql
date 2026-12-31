-- Private GPS evidence storage foundation.
-- Uploads remain disabled in the public app until the organizer approves the
-- final privacy notice, retention schedule and operational verification rules.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'gps-evidence',
  'gps-evidence',
  false,
  26214400,
  array['application/gpx+xml','application/xml','text/xml','application/octet-stream']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 26214400,
  allowed_mime_types = excluded.allowed_mime_types;

-- No anon access. A signed-in participant may read only their own evidence
-- when the object is stored under their Auth UUID and registration UUID.
drop policy if exists "Participants read own GPS evidence" on storage.objects;
create policy "Participants read own GPS evidence"
on storage.objects for select to authenticated
using (
  bucket_id = 'gps-evidence'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (
    select 1
    from public.registrations r
    where r.id::text = (storage.foldername(name))[2]
      and r.user_id = (select auth.uid())
  )
);

-- Upload policy is intentionally absent. Upload must go through a future
-- authenticated server endpoint that verifies CAPTCHA, rate limits, registration
-- ownership, file bytes and event-specific rules before writing any object.
-- Organizers can inspect evidence through the admin server path only.
