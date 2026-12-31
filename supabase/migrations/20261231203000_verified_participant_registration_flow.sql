-- Verified participant self-service intake with an organizer-controlled closed-by-default switch.
-- Public/anonymous INSERT stays unavailable. Participants must verify their email through Supabase Auth.
alter table public.site_settings
  add column if not exists registration_open boolean not null default false;

alter table public.registrations
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists adult_confirmation boolean not null default false;

alter table public.registrations
  alter column birth_year drop not null;

alter table public.registrations
  add constraint registrations_adult_confirmation_check
  check (adult_confirmation = true);

create unique index if not exists registrations_one_per_user_and_format
  on public.registrations (user_id, category)
  where user_id is not null;

create or replace function public.trctrk_email_is_verified()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users u
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
  );
$$;

create or replace function public.trctrk_registration_is_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select s.registration_open
    from public.site_settings s
    where s.setting_key = 'public_site'
    limit 1
  ), false);
$$;

revoke all on function public.trctrk_email_is_verified() from public, anon;
grant execute on function public.trctrk_email_is_verified() to authenticated;
revoke all on function public.trctrk_registration_is_open() from public;
grant execute on function public.trctrk_registration_is_open() to anon, authenticated;

drop policy if exists "Verified participants can submit while registration is open" on public.registrations;
create policy "Verified participants can submit while registration is open"
on public.registrations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and lower(email) = lower((select auth.jwt() ->> 'email'))
  and (select public.trctrk_email_is_verified())
  and (select public.trctrk_registration_is_open())
  and adult_confirmation = true
  and rules_consent = true
  and privacy_consent = true
  and payment_status = 'pending'
  and registration_status = 'pending'
  and medal_status = 'not_ready'
  and public_results_opt_in = false
  and public_display_name is null
);

drop policy if exists "Participants can view their own registration" on public.registrations;
create policy "Participants can view their own registration"
on public.registrations
for select
to authenticated
using (user_id = (select auth.uid()));

comment on column public.registrations.user_id is 'Supabase Auth account that submitted this registration; organizer-only for administration.';
comment on column public.registrations.adult_confirmation is 'Explicit participant declaration of 18+ eligibility for the selected format.';
comment on column public.site_settings.registration_open is 'Organizer-controlled switch for accepting verified participant registrations; defaults to closed.';