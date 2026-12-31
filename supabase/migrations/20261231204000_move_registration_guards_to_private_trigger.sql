-- Replace API-callable SECURITY DEFINER helpers with a private trigger.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.trctrk_guard_registration_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email_confirmed boolean := false;
  v_account_email text;
  v_registration_open boolean := false;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select (u.email_confirmed_at is not null), u.email
    into v_email_confirmed, v_account_email
  from auth.users u
  where u.id = (select auth.uid());

  if not coalesce(v_email_confirmed, false) then
    raise exception 'Email address must be confirmed' using errcode = '42501';
  end if;

  if new.user_id is distinct from (select auth.uid())
     or lower(new.email) is distinct from lower(coalesce(v_account_email, '')) then
    raise exception 'Registration identity does not match the authenticated account' using errcode = '42501';
  end if;

  select s.registration_open into v_registration_open
  from public.site_settings s
  where s.setting_key = 'public_site'
  limit 1;

  if not coalesce(v_registration_open, false) then
    raise exception 'Registration is closed' using errcode = '42501';
  end if;

  if new.adult_confirmation is not true
     or new.rules_consent is not true
     or new.privacy_consent is not true then
    raise exception 'Required confirmations are missing' using errcode = '23514';
  end if;

  if new.payment_status <> 'pending'
     or new.registration_status <> 'pending'
     or new.medal_status <> 'not_ready'
     or new.public_results_opt_in is not false
     or new.public_display_name is not null then
    raise exception 'Invalid initial registration state' using errcode = '23514';
  end if;

  return new;
end;
$$;

revoke all on function private.trctrk_guard_registration_insert() from public, anon, authenticated;

drop trigger if exists trctrk_guard_registration_insert on public.registrations;
create trigger trctrk_guard_registration_insert
before insert on public.registrations
for each row execute function private.trctrk_guard_registration_insert();

drop policy if exists "Verified participants can submit while registration is open" on public.registrations;
create policy "Verified participants can submit while registration is open"
on public.registrations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and lower(email) = lower((select auth.jwt() ->> 'email'))
);

drop function if exists public.trctrk_email_is_verified();
drop function if exists public.trctrk_registration_is_open();
