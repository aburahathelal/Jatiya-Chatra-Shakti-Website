# Authentication migration plan

## Current state retained temporarily

`src/lib/admin-auth.ts` and `src/lib/unit-admin-auth.ts` continue to support the existing site. They are not removed in Phase B.

## Migration approach

1. Build a one-time admin identity inventory from legacy login IDs and unit relationships. Do not read or expose passwords.
2. Create Supabase Auth identities only with verified administrator emails and a secure invite/password-reset activation flow.
3. Link each Auth UUID to `profiles` and a protected `user_roles` row; assign `unit_id` only for unit admins.
4. Introduce server-side Supabase `getClaims()` authorization alongside legacy routes, then switch each route after RLS tests pass.
5. Keep legacy login active until acceptance tests, account activation, and rollback procedures are verified.
6. Revoke legacy sessions only after explicit approval and a verified cutover window.

## Prohibitions

- Never reverse or transfer scrypt hashes to Supabase Auth.
- Never auto-promote public registrations.
- Never authorize from frontend state or user-editable metadata.
- Never expose service-role credentials to a browser.
