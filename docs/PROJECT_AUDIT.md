# JCS Website project audit

Audit date: 2026-12-11. Reviewed `src/app`, `src/components`, `src/lib`, route handlers, configuration and `.data`; no secret values were read.

## Current architecture

Next.js App Router + React 19 + TypeScript + Tailwind + Lucide and Bengali-first UI. Public pages: homepage, Central Council and membership application. Custom HMAC cookie authentication backs central/unit admin areas. Mutable state is currently local JSON, localStorage and IndexedDB.

## Findings

| Severity | Finding | Evidence / action |
| --- | --- | --- |
| Critical | Local `.data/*.json` persistence is not safe or durable on Vercel. | Migrate to Supabase PostgreSQL before deployment. |
| Critical | No RLS-backed data model exists. | Add migrations, RLS and server authorization. |
| High | Central/admin credentials and sessions are custom; unit accounts are JSON records. | Migrate through Supabase invitations/password reset; do not convert password hashes. |
| High | Editable homepage/dashboard state lives in localStorage/IndexedDB. | Move to authorized database operations. |
| High | Images are base64/JSON rather than protected storage objects. | Use Supabase Storage and media metadata. |
| High | Login/write routes lack distributed rate limiting. | Add shared serverless-compatible limiting before production. |
| Medium | Hand-written input validation and response shapes differ per API. | Introduce Zod and common API helpers. |
| Medium | No error/not-found surface, structured logs, audit trail, security headers or health endpoint. | Add incrementally and verify in preview. |
| Medium | Raw `<img>` tags bypass Next Image optimization/host controls. | Convert eligible public images after Storage migration. |
| Medium | Large CSS and client components need feature-level splitting after migration. | Preserve current UI while refactoring. |
| Low | `next lint` is deprecated/interactive. | Migrate to CI-safe ESLint CLI. |
| Informational | `.git` and `node_modules` were previously removed in cleanup. | Reinitialize Git before GitHub/CI; run `npm ci` before checks. |

## Data sources

| Source | Target |
| --- | --- |
| `.data/central-council.json` | `central_council_members` |
| `.data/membership.json` | `profiles`, `user_roles`, `membership_applications` |
| `.data/home-branding.json` | settings + Storage metadata |
| seed JSON, localStorage, IndexedDB | dry-run reviewed import / feature data tables |

## Verification

- `npx tsc --noEmit` passed on 2026-12-11.
- `npm run build` passed on Next.js 15.5.29 on 2026-12-11.
- Supabase, RLS and Storage remain unverified until a test project is configured.
