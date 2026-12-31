# GPS upload and retention deployment

## Upload endpoint
- Function: `gps-evidence-upload`
- JWT verification: enabled.
- Requires a confirmed Auth user, owned registration, Turnstile verification, rate limit and GPX/TCX validation.
- Requires the custom Edge Function secret `TURNSTILE_SECRET_KEY`. Turnstile setup is intentionally excluded from this change.

## Retention
- Function: `gps-evidence-retention`
- JWT gateway verification: disabled only because the function enforces its own bearer-secret authentication.
- Function secret required: `GPS_RETENTION_CRON_SECRET`.
- The identical high-entropy secret must be stored as a GitHub Actions repository secret named `GPS_RETENTION_CRON_SECRET`.
- The workflow `.github/workflows/gps-retention.yml` calls the function daily at 02:17 UTC.
- The planned event ends 25 April 2027. GPS evidence is retained until 30 full days have elapsed; the workflow starts on 26 May 2027 UTC. The function independently refuses deletion before that date.
- The function deletes each private Storage object first, then deletes its metadata row only when Storage reports success. Failed items remain for retry. Each run processes at most 100 items; further daily runs continue processing.
- No GPS track or precise route is ever published by the retention workflow.

## Required administrator setup
1. In Supabase Edge Function Secrets, add `GPS_RETENTION_CRON_SECRET`.
2. In GitHub repository Settings → Secrets and variables → Actions, add the same value as `GPS_RETENTION_CRON_SECRET`.
3. Use a long, randomly generated secret; do not put it in source code, issues, PR comments or chat.
4. Enable Supabase Auth Leaked Password Protection in the Auth security settings.
5. After the secrets are installed, run the workflow manually once against an empty/test dataset and confirm it returns a successful no-op. Do not upload real GPS tracks until all setup and end-to-end checks are complete.

## Safety state
- Public registration remains closed.
- Participant GPS intake remains blocked until Turnstile is configured.
- No automatic deletion is considered active until both retention secrets are configured and a successful test run is recorded.
