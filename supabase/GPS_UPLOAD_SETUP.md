# GPS upload endpoint — deployment checklist

The Edge Function has been deployed with JWT verification enabled. The participant upload UI and organizer review panel are committed in this PR. Upload remains fail-closed until the Turnstile site and secret keys are configured.

## Function
- Function name: `gps-evidence-upload`
- Entry point: `supabase/functions/gps-evidence-upload/index.ts`
- Deploy with JWT verification enabled (`verify_jwt: true`).
- Required custom Edge Function secret:
  - `TURNSTILE_SECRET_KEY`

Supabase injects `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` into hosted Edge Functions automatically. The service-role key must never be added to GitHub Pages or browser config.
- Cloudflare Turnstile site key is a public browser setting; secret key must remain in Edge Function secrets.

## Required deployment order
1. Apply migrations `20261231210000_private_gps_storage.sql`, `20261231220000_gps_evidence_intake.sql`, and `20261231230000_gps_admin_review_access.sql` (already applied to the linked Supabase project).
2. Configure a Cloudflare Turnstile widget for the exact GitHub Pages origin.
3. Set `TURNSTILE_SECRET_KEY` in Supabase Edge Function secrets.
4. Deploy `gps-evidence-upload` with JWT verification enabled.
5. Run tests using synthetic GPX/TCX files and a dedicated test account; verify cross-account access is denied.
6. Only after the responsible organizer has approved the final privacy notice, retention/deletion schedule, appeal process and GPS rules, activate participant upload.

## Current server-side behavior
- Requires a confirmed Supabase Auth user and an owned registration.
- Requires a successful Turnstile server-side verification.
- Applies an atomic maximum of 3 upload attempts per account per hour.
- Accepts GPX and TCX only; FIT is rejected until a tested parser is added.
- Enforces 25 MB, parses XML without DTD/entity declarations, validates coordinates/timestamps and rejects implausible jumps.
- Stores original files in the private `gps-evidence` bucket and writes metadata to `public.gps_evidence`.
- Does not publish GPS tracks or automatically verify race completion. Every upload stays pending manual review.

## Still intentionally blocked
- Browser upload and organizer review UI are in the PR branch; participant upload remains blocked until Turnstile keys are configured.
- No retention job deletes evidence yet. A deletion schedule must be approved before GPS evidence collection is activated.
- No public results are created from an upload.
- The GPS migrations are already applied to the linked Supabase project and the Edge Function is deployed; this PR still requires review and merge before the static-site changes reach the public GitHub Pages site.
