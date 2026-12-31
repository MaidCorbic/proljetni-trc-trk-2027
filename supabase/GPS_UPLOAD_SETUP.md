# GPS upload endpoint — deployment checklist

The implementation is deliberately not deployed or exposed by the static site yet.

## Function
- Function name: `gps-evidence-upload`
- Entry point: `supabase/functions/gps-evidence-upload/index.ts`
- Deploy with JWT verification enabled (`verify_jwt: true`).
- Required Supabase Edge Function secrets:
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never add to GitHub Pages or browser config)
  - `TURNSTILE_SECRET_KEY`
- Cloudflare Turnstile site key is a public browser setting; secret key must remain in Edge Function secrets.

## Required deployment order
1. Apply migrations `20261231210000_private_gps_storage.sql` and `20261231220000_gps_evidence_intake.sql`.
2. Configure a Cloudflare Turnstile widget for the exact GitHub Pages origin.
3. Set the four function secrets in Supabase Edge Function secrets.
4. Deploy `gps-evidence-upload` with JWT verification enabled.
5. Run tests using synthetic GPX/TCX files and a dedicated test account; verify cross-account access is denied.
6. Only after the responsible organizer has approved the final privacy notice, retention/deletion schedule, appeal process and GPS rules, build and enable the participant-facing upload UI.

## Current server-side behavior
- Requires a confirmed Supabase Auth user and an owned registration.
- Requires a successful Turnstile server-side verification.
- Applies an atomic maximum of 3 upload attempts per account per hour.
- Accepts GPX and TCX only; FIT is rejected until a tested parser is added.
- Enforces 25 MB, parses XML without DTD/entity declarations, validates coordinates/timestamps and rejects implausible jumps.
- Stores original files in the private `gps-evidence` bucket and writes metadata to `public.gps_evidence`.
- Does not publish GPS tracks or automatically verify race completion. Every upload stays pending manual review.

## Still intentionally blocked
- No browser upload form is enabled.
- No retention job deletes evidence yet. A deletion schedule must be approved before GPS evidence collection is activated.
- No public results are created from an upload.
- No production migrations or function deployment are performed by this PR.
