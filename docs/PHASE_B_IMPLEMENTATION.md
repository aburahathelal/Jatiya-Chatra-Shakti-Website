# Phase B implementation record

## Safety checks

- Existing `.cleanup-backup-2026-12-11` was present and left untouched.
- `.gitignore` excludes `.env*` while retaining `.env.example`; it excludes `.data/`.
- Local `.git` metadata is absent. Recovery requires an external backup or remote clone; no Git recovery/change was attempted.
- No `.env.local` values were read or printed.

## Changes

- Added `supabase/migrations/202612110002_harden_rls.sql` for non-recursive role checks, cross-unit protection and central administrator policies.
- Added `supabase/tests/rls_security.sql`; it is test-only and unexecuted pending a local/test Supabase environment.
- Updated `src/lib/supabase/middleware.ts` and `src/middleware.ts` to await token claim validation and propagate cookie refresh responses.
- Added `scripts/inspect-legacy-data.mjs`, a read-only data preflight; no database import or source-file modification occurs.
- Added Phase B RLS, data, Auth and API security plans.

## Tests and verification

- `node scripts/inspect-legacy-data.mjs --json` passed: 113 council records, 0 legacy administrators, 0 legacy applications and 4 branding image fields; no JSON/duplicate validation errors. It made no writes.
- `npx tsc --noEmit` passed on 2026-12-11.
- `npm run build` passed on 2026-12-11 (Next.js 15.5.29).
- RLS pgTAP tests: blocked until Supabase local/test infrastructure and migrations are available.
- No production migration, deployment, JSON import or authentication cutover was executed.

## Remaining blockers

1. Non-production Supabase project credentials and local/test tooling.
2. Reviewed organizational-unit UUID mapping for legacy applications.
3. Administrator verified-email inventory for invitations.
4. A chosen distributed rate-limit provider.
5. Restored Git remote/history before CI/Vercel Git integration.

## Phase C preparation after Phase B

- Added an unapplied Storage bucket/RLS migration and storage plan. No Storage bucket, database row, remote object or legacy base64 asset has been changed.
- Added a default-dry-run legacy-data migrator. It has not been executed in apply mode.
