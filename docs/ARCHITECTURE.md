# Architecture

## Current

`Browser → Next.js pages/client components → Route Handlers → local JSON / browser storage`

## Target

`Browser → Server Components or authorized mutations → Supabase Auth / PostgreSQL with RLS / Supabase Storage`

- `src/lib/supabase`: SSR browser/server/session utilities only.
- `src/lib/auth`: server identity and role/scope checks.
- `src/lib/validation`: shared Zod boundary schemas.
- `src/services`: domain logic separated from presentation.
- `supabase/migrations`: append-only schema and RLS migrations.
- `scripts`: dry-run JSON import tools only.

The public browser receives only the Supabase publishable key. Service-role keys remain server-only.
