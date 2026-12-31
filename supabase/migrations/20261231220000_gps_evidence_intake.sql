-- Server-mediated GPS submissions. No client INSERT/SELECT policies are granted.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.gps_upload_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  window_started_at timestamptz not null,
  attempts integer not null default 1 check (attempts > 0),
  primary key (user_id)
);
revoke all on private.gps_upload_rate_limits from public, anon, authenticated;

create table if not exists public.gps_evidence (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  file_format text not null check (file_format in ('GPX','TCX')),
  file_size_bytes integer not null check (file_size_bytes between 1 and 26214400),
  calculated_distance_km numeric(8,3) not null check (calculated_distance_km > 0),
  started_at timestamptz not null,
  ended_at timestamptz not null,
  review_status text not null default 'pending' check (review_status in ('pending','needs_review','accepted','rejected')),
  created_at timestamptz not null default now(),
  constraint gps_evidence_time_order check (ended_at > started_at)
);
create unique index if not exists gps_evidence_one_submission_per_registration on public.gps_evidence(registration_id);
alter table public.gps_evidence enable row level security;
revoke all on public.gps_evidence from public, anon, authenticated;

create or replace function private.trctrk_claim_gps_upload(p_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_attempts integer;
begin
  if p_user_id is null or p_user_id is distinct from (select auth.uid()) then
    return false;
  end if;
  insert into private.gps_upload_rate_limits(user_id,window_started_at,attempts)
  values(p_user_id,v_now,1)
  on conflict(user_id) do update
    set window_started_at = case
          when private.gps_upload_rate_limits.window_started_at < v_now - interval '1 hour' then v_now
          else private.gps_upload_rate_limits.window_started_at end,
        attempts = case
          when private.gps_upload_rate_limits.window_started_at < v_now - interval '1 hour' then 1
          else private.gps_upload_rate_limits.attempts + 1 end
  returning attempts into v_attempts;
  return v_attempts <= 3;
end;
$$;
revoke all on function private.trctrk_claim_gps_upload(uuid) from public, anon;
grant execute on function private.trctrk_claim_gps_upload(uuid) to authenticated;

comment on table public.gps_evidence is
'Private GPS evidence metadata. Writes are performed only by the authenticated server function using service credentials; never expose precise tracks publicly.';

create or replace function public.trctrk_claim_gps_upload()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select private.trctrk_claim_gps_upload((select auth.uid()));
$$;
revoke all on function public.trctrk_claim_gps_upload() from public, anon;
grant execute on function public.trctrk_claim_gps_upload() to authenticated;
