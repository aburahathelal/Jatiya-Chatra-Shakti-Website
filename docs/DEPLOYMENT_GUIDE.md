# Vercel deployment guide

## Preconditions

1. Reinitialize Git and push to a user-controlled GitHub repository. The local `.git` directory was intentionally removed during cleanup.
2. Configure and test a non-production Supabase project first.
3. Apply reviewed migrations only to the intended environment. Never use production data for destructive tests.

## Vercel environments

Create separate Preview and Production values for:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY
JCS_MIGRATION_ENV
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only and must never be prefixed with `NEXT_PUBLIC_`. Set `JCS_MIGRATION_ENV=non-production` only in a dedicated test environment; do not set it in Production.

## Supabase configuration

- Set Site URL to the production domain after it is approved.
- Add Vercel preview URLs and the production callback URL to Supabase Auth redirect allowlists.
- Run RLS tests against a test project before any production migration.
- Configure database backups/PITR according to the selected Supabase plan and verify a restore runbook.

## Preview checklist

- Confirm `/api/health` returns only service health metadata.
- Check public pages, Bengali font rendering and mobile layouts.
- Test Auth callback/login/reset only with test identities.
- Test Storage policies with authorized and unauthorized users.
- Review Vercel runtime logs; do not log credentials, tokens, cookies or full membership applications.

## Rollback

Use Vercel's previous deployment promotion for code rollback. Database changes require a reviewed forward corrective migration; do not roll back schema by deleting production tables. Restore data only using a tested provider backup/PITR procedure.

## Deployment status

No Vercel project has been linked and no preview or production deployment has been created by this work.
