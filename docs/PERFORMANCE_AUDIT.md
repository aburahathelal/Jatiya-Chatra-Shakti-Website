# Performance audit

The pre-migration production build reported about 103 kB shared JS plus 109–125 kB per interactive route. Re-measure after dependency and feature changes; no unmeasured performance claim is made.

Main opportunities: replace base64 payloads with storage URLs, move mutable browser state to server data, use `next/image` where suitable, reduce hydration in large client components, and design public-cache rules separately from private `no-store` responses.
