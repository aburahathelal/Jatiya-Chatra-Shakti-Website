# Security audit

## Existing strengths

Existing code uses scrypt/timing-safe password comparison, httpOnly production cookies, same-origin checks on mutations, request-size limits and `no-store` for sensitive routes.

## Risks to resolve

1. **Critical:** local JSON is the authorization/data store; there is no RLS or transaction safety.
2. **High:** no shared rate limit or failed-login monitoring.
3. **High:** base64 media lacks Storage authorization, signature validation and lifecycle controls.
4. **High:** custom sessions have no revocation, verified email, password reset or MFA integration.
5. **Medium:** client-side content state has no authorization/audit trail.
6. **Medium:** CSP/HSTS/frame/permissions headers and audit logs are missing.

Before production: verify Supabase identity with `getClaims()`, enable RLS on every exposed table/bucket, use least-privilege storage rules, add distributed rate limiting, redacted structured logs and preview-tested headers. No application is hack-proof.

## Dependency evidence

`npm audit --omit=dev` on 2026-12-11 identified advisories in Next.js 15.5.28 and bundled PostCSS. Next.js was updated to 15.5.29, removing the direct Next-specific findings. The remaining PostCSS advisory is bundled through the Next 15 line; npm offers only a Next 16.5.1 major upgrade as the automatic fix. It remains an open high-severity supply-chain risk and requires a separately reviewed Next 16 migration rather than a blind upgrade.
