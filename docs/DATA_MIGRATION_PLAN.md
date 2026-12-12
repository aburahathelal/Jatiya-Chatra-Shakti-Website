# Legacy data migration plan

## Sources retained unchanged

- `.data/central-council.json`
- `.data/membership.json`
- `.data/home-branding.json`

The application will not remove or overwrite any source JSON until import counts and records are reconciled.

## Read-only preflight

Run `node scripts/inspect-legacy-data.mjs --json`. The script only reads `.data`, reports malformed records/duplicate identifiers and reports counts. It never calls Supabase or writes files.

`scripts/migrate-legacy-data.mjs` is a second runner. Its default is also dry-run. Remote writes are limited to Central Council inserts and require all of: `--apply`, `--confirm-non-production`, `JCS_MIGRATION_ENV=non-production`, the Supabase URL, and a server-only service-role key. It queries existing `legacy_id` values and inserts only missing records; it never upserts or overwrites rows.

## Import order

1. Back up `.data` outside the deploy artifact.
2. Apply migrations to a non-production project.
3. Import organizational units from a reviewed UUID mapping, because legacy applications refer to `unitType` and `unitName`, not database UUIDs.
4. Import council members with `legacy_id` idempotency keys.
5. Import membership applications with source-ID idempotency keys and count reconciliation.
6. Create admin profiles/roles only after verified email identities are invited; do not import legacy password hashes.
7. Upload reviewed base64 branding assets to Storage and save generated object paths, not base64 strings.

## Safe retry rules

The future apply tool must use unique legacy IDs, reject conflicting mismatches, emit a JSON summary, and require explicit `--apply` plus a non-production environment confirmation. It must not use upserts that silently overwrite records.
