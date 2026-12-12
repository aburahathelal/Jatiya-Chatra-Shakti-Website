# Phase B RLS security fixes

## Changed migration

`supabase/migrations/202612110002_harden_rls.sql` is a forward-only migration layered on the existing initial schema. It has not been applied to any Supabase project.

## Unit ownership protection

- Unit-admin UPDATE `USING` only exposes applications whose current `unit_id` equals the caller's protected role scope.
- `WITH CHECK` requires the resulting row to remain in that same scope, be accepted/rejected, and set `reviewed_by` to the authenticated caller.
- A `BEFORE UPDATE OF unit_id` trigger rejects unit reassignment unless the caller has an active central/super-admin role.
- This prevents both direct unit reassignment and cross-unit update attempts.

## Recursive-RLS avoidance

`private.has_active_role(...)` is a narrowly scoped `SECURITY DEFINER` boolean helper. It sets a fixed search path, checks only `auth.uid()`, has no caller-provided SQL, is not in the exposed `public` schema, and grants execute only to `authenticated`. Policies use it instead of querying `user_roles` recursively.

## Role escalation prevention

`user_roles` deliberately has no browser INSERT, UPDATE or DELETE policy. Role assignment, suspension and restoration must be a trusted server-side administrative operation. Users can only read their own role.

## Additional administrator policies

Central/super administrators receive explicit policies for profiles, organizational units, council records, website settings, media metadata, applications and audit-log reads. Audit logs have no client write policy.

## Test file

`supabase/tests/rls_security.sql` defines isolated pgTAP coverage for same-unit access, cross-unit read/update denial, reassignment denial and self-role-escalation denial. It is unexecuted because no local/test Supabase environment is configured.
