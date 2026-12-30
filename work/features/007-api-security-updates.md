---
status: in-progress # in-progress | parked | done
---

# Security updates for the API

Assumed business rules: none

- [x] Update `resend` from 4 to 6
  - evidence: compiled API with the real package against a fake local mail server: send 200 with the
    right sender, recipient, reply address and escaped HTML; 400, 413, 429 and mailer error 500 as before
- [x] Remove `@vercel/node` and `vercel`: their latest versions (44 and 69) still had 36 alerts
  - evidence: only two types were used, now in `api/lib/http.ts`; the deploy runs its own `npx vercel@65`;
    `npm audit` in `api/` → 38 to 0; type-check passes
- [x] After the deploy: one real message sent with the contact form
  - evidence: the user confirmed that the email arrived
