# Storage migration plan

`supabase/migrations/202612110003_storage_buckets.sql` prepares four buckets without applying them:

| Bucket | Access | Allowed uploads |
| --- | --- | --- |
| `branding-public` | public read; central-admin write | JPEG, PNG, WebP up to 2 MB |
| `council-public` | public read; central-admin write | JPEG, PNG, WebP up to 5 MB |
| `organization-public` | public read; central-admin write | JPEG, PNG, WebP up to 5 MB |
| `documents-private` | signed URL only; central-admin write | PDF up to 10 MB |

The migration grants no public upload, replacement or deletion permission. The browser must not directly upload base64 data. A later authorized upload service must validate MIME type, byte size and file signature, produce an opaque object path, write `media_assets` metadata, and delete orphaned objects only after a transaction-safe reference check.

No bucket exists remotely until this migration is applied to a non-production project.
