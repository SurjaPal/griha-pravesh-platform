# Security Architecture & Hardening Checklist

This project is hardened for live client demos and production deployment:

1. **HTTP Security Headers (`next.config.ts`)**:
   - `Content-Security-Policy` (restricts origins, disables `object-src`, blocks framing via `frame-ancestors 'none'`).
   - `Strict-Transport-Security` (HSTS 2-year preload).
   - `X-Frame-Options: DENY` (anti-clickjacking).
   - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` locking down camera/mic/geolocation/USB/payment, `COOP`, and `CORP`.
   - `poweredByHeader: false` prevents framework fingerprinting.

2. **Authentication & Session Security (`src/lib/auth.ts`)**:
   - Zero `localStorage` tokens. Uses HMAC-SHA256 signed `httpOnly`, `SameSite=Lax`, `Secure` (in prod) cookies with 8-hour TTL.
   - `crypto.timingSafeEqual` for PIN and signature verification to mitigate timing side-channel attacks.

3. **API Hardening (`src/lib/security.ts` & `src/app/api/*`)**:
   - Strict **Zod `.strict()`** schema validation on all `POST` and `PATCH` routes (rejects unknown properties, validates 10-digit Indian phone numbers and plot ID regexes).
   - Same-origin CSRF check on all state-mutating endpoints.
   - Sliding-window IP rate limiting on `/api/auth/login` (8 attempts / 15 min) and `/api/leads` (6 req / min).
   - Input sanitization + HTML escaping (`escapeHtml`) on dynamic quotation generation; zero `dangerouslySetInnerHTML`.
   - Atomic JSON file writes (`data/*.json`) to prevent corruption during concurrent requests.

4. **Production Deployment Checklist**:
   - Set a 64-char random `SESSION_SECRET` and a strong `ADMIN_ACCESS_PIN` in `.env.local` or your hosting provider's secret manager (Vercel/Cloudflare/Railway).
   - Swap `src/lib/store.ts` to PostgreSQL/Supabase with Row-Level Security (RLS) and move rate limiting to Upstash Redis for multi-region scale.
