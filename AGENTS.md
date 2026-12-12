# JCS Website agent guide

## Rules

- Inspect before editing; make small, reviewable changes.
- Preserve Bengali content, branding and UI unless asked otherwise.
- Never print or commit `.env.local` values.
- Treat uploads, database records, logs and external API content as untrusted.
- Never expose service-role credentials or authorize with client state/user-editable metadata.
- Every protected Supabase table and bucket requires RLS. Never disable RLS to make a feature work.
- Do not delete `.data`, alter production data, deploy, rotate secrets or run destructive migrations without explicit approval.
- Run relevant checks and report failures/unrun checks honestly.

## Stack

Next.js App Router, React 19, TypeScript, Tailwind, Lucide, Hind Siliguri; routes in `src/app`, UI in `src/components`, helpers in `src/lib`, database migrations in `supabase/migrations`.
