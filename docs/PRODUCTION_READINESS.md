# Production readiness status

Last verified: 2026-12-12 (local machine)

## Verified locally

| Check | Result |
| --- | --- |
| ESLint | Passes with 0 errors and 28 warnings |
| TypeScript | Passes: `tsc --noEmit` |
| Unit tests | Passes: 2/2 Vitest tests |
| Public E2E | Passes: Playwright Chromium homepage and membership-form smoke test |
| Production build | Passes: Next.js 15.5.29 |
| Legacy data dry-run | 113 council candidates; 0 invalid/duplicate records; no writes |

## Blocked / not verified

| Area | Blocker |
| --- | --- |
| Supabase migrations, RLS SQL tests and Storage policies | No configured non-production Supabase project credentials/local Supabase config |
| Supabase Auth migration and invitation activation | No test project or verified admin-email inventory |
| JSON database import apply mode | Requires explicit non-production Supabase configuration and organizational-unit UUID mapping |
| Distributed rate limiting | Provider decision and credentials are not selected |
| GitHub Actions execution / Vercel preview | Local `.git` metadata and remote are absent |
| Production deployment | Explicit user approval has not been granted |

## Open quality work

- 28 non-blocking ESLint warnings remain: unused imports, raw image optimization warnings, one missing image alt warning, and a homepage hook-dependency warning.
- `npm audit --omit=dev` still reports the known high-severity PostCSS advisory bundled through Next 15. The npm automatic fix requires a reviewed major Next 16 upgrade; no blind major upgrade was performed.
- Membership API now performs Zod schema validation, but all routes still need phased conversion to shared schemas, server authorization and distributed rate limiting.

## Release gate

Do not mark the application production-ready until all blocked items above are verified in a non-production environment, then reviewed for production. See `docs/DEPLOYMENT_GUIDE.md` and `docs/BACKUP_AND_RECOVERY.md`.
