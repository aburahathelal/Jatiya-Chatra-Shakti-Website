# API security remediation plan

## Priority 0 — before Supabase cutover

- Add a shared, serverless-compatible distributed rate limiter to `src/app/api/admin/login/route.ts` and `src/app/api/unit-admin/login/route.ts`; do not use an in-memory map.
- Introduce Zod request/response schemas for every `src/app/api/**/route.ts` boundary.
- Standardize no-store error/success response envelopes and request IDs.

## Route observations

| Endpoint area | Current gap | Remediation |
| --- | --- | --- |
| `api/admin/*` | Custom session; no rate limit; manual validation | Migrate after invitation activation and server `getClaims()` checks. |
| `api/unit-admin/*` | JSON-backed users/applications; no rate limit | Use protected role scope and RLS after data import. |
| `api/unit-admins/*` | Privileged mutation uses custom central cookie | Require central role server check and audit record. |
| `api/central-council` | Public response may expose phone data; base64 photo payloads | Define public field projection and Storage URL metadata. |
| `api/home-branding` | Base64 payload and local file write | Use restricted Storage upload flow and public metadata only. |
| `api/membership-applications` | No database/RLS, manual validation | Zod input validation, public insert policy, rate limit/anti-abuse. |
| `api/unit-catalog` | Dynamic/no-store although mostly static | Make cache policy deliberate after database source is selected. |

## Error-handling standard

Return stable Bengali messages to users, proper status codes, and no stack traces. Log only redacted structured events server-side. Do not log passwords, cookies, tokens, full applications or service keys.
