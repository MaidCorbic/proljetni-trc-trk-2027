-- Guardian consent is not universally applicable to an adults-only registration.
-- Keep the field for records where it is applicable, but do not force TRUE for every participant.
alter table public.registrations
  alter column guardian_consent set default false;

alter table public.registrations
  drop constraint if exists registrations_guardian_consent_check;

comment on column public.registrations.guardian_consent is
  'True only when guardian consent is applicable and has been obtained; false otherwise.';