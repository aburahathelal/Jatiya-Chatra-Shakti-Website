-- Phase B security hardening. Apply after 202612110001_initial_jcs_schema.sql.
-- This is forward-only; it does not alter legacy JSON data or remove the existing auth system.

create schema if not exists private;
revoke all on schema private from public;

-- SECURITY DEFINER is limited to the caller's auth.uid(), uses a fixed search_path,
-- and returns only a boolean. It avoids recursive user_roles RLS lookups in policies.
create or replace function private.has_active_role(required_roles public.app_role[], target_unit_id uuid default null)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, auth
as $$
  select exists (
    select 1
    from public.user_roles as role_row
    where role_row.user_id = auth.uid()
      and role_row.role = any(required_roles)
      and role_row.suspended_at is null
      and (target_unit_id is null or role_row.unit_id = target_unit_id)
  );
$$;

revoke all on function private.has_active_role(public.app_role[], uuid) from public;
grant usage on schema private to authenticated;
grant execute on function private.has_active_role(public.app_role[], uuid) to authenticated;

create or replace function public.prevent_profile_identity_change()
returns trigger
language plpgsql
set search_path = pg_catalog, public
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'Profile identity cannot be changed.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.prevent_unauthorized_application_unit_change()
returns trigger
language plpgsql
set search_path = pg_catalog, public, private
as $$
begin
  if new.unit_id is distinct from old.unit_id
    and not private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]) then
    raise exception 'Only central administration may reassign an application unit.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_identity_change on public.profiles;
create trigger profiles_prevent_identity_change
before update on public.profiles
for each row execute function public.prevent_profile_identity_change();

drop trigger if exists applications_prevent_unit_change on public.membership_applications;
create trigger applications_prevent_unit_change
before update of unit_id on public.membership_applications
for each row execute function public.prevent_unauthorized_application_unit_change();

-- Replace policies with non-recursive role checks. user_roles remains read-own-only;
-- no INSERT, UPDATE, or DELETE policy exists for browser roles.
drop policy if exists "central manage units" on public.organizational_units;
drop policy if exists "central manage council" on public.central_council_members;
drop policy if exists "central manage settings" on public.website_settings;
drop policy if exists "central manage applications" on public.membership_applications;
drop policy if exists "unit applications" on public.membership_applications;
drop policy if exists "unit review pending" on public.membership_applications;

create policy "central read profiles" on public.profiles
for select to authenticated using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));
create policy "central update profiles" on public.profiles
for update to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]))
with check (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));

create policy "central manage units" on public.organizational_units
for all to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]))
with check (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));
create policy "central manage council" on public.central_council_members
for all to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]))
with check (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));
create policy "central manage settings" on public.website_settings
for all to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]))
with check (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));
create policy "central manage media metadata" on public.media_assets
for all to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]))
with check (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));
create policy "central read audit logs" on public.audit_logs
for select to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));
create policy "central manage applications" on public.membership_applications
for all to authenticated
using (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]))
with check (private.has_active_role(array['super_admin', 'central_admin']::public.app_role[]));

create policy "unit admins read own unit applications" on public.membership_applications
for select to authenticated
using (private.has_active_role(array['unit_admin']::public.app_role[], unit_id));
create policy "unit admins review own pending applications" on public.membership_applications
for update to authenticated
using (
  status = 'pending'
  and private.has_active_role(array['unit_admin']::public.app_role[], unit_id)
)
with check (
  status in ('accepted', 'rejected')
  and reviewed_by = auth.uid()
  and reviewed_at is not null
  and private.has_active_role(array['unit_admin']::public.app_role[], unit_id)
);
