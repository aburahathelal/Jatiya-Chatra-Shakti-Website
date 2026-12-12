# Backup and recovery

## Current local data

`.data/` remains unchanged and is ignored by Git. The `.cleanup-backup-2026-12-11` directory remains intact. Copy both to encrypted, access-controlled storage before migration.

## Target production controls

- Enable provider-managed PostgreSQL backups and point-in-time recovery where available.
- Keep Storage object versioning/lifecycle policy aligned with retention requirements.
- Test a restore in an isolated environment before relying on the procedure.
- Record migration report counts before and after each import.
- Preserve immutable audit-log export access for authorized administrators only.

## Recovery sequence

1. Freeze writes and identify the affected scope.
2. Promote or roll back application code in Vercel if the issue is code-only.
3. Restore database data only in an isolated environment first.
4. Reconcile application, media and audit-log references before resuming writes.
5. Document the incident without recording credentials or personal data in public logs.
