# Phased migration plan

1. **Audit — complete:** document source, data stores, risks and build evidence.
2. **Foundation:** restore packages, add Supabase SSR utilities, environment template, error UI and CI-safe linting.
3. **Database:** add reviewed migrations for current modules and RLS policies; test against a non-production project first.
4. **Data:** preserve `.data`; create a dry-run importer with validation, duplicate detection and record-count reconciliation.
5. **Auth:** invite/reactivate identities through Supabase Auth; replace custom sessions per module; never convert old password hashes.
6. **Storage/content:** migrate base64 media, then localStorage/IndexedDB content feature by feature.
7. **Hardening:** Zod, API contracts, rate limiting, audit logs, tests and preview deployment.

Blockers: a Supabase test project is required for live Auth/RLS/Storage/import testing; a Git remote is required for GitHub Actions and Vercel Git integration.
