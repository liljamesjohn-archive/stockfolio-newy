# Authentication

Session model for Stockfolio. Supabase Auth under the hood. Dashboard is the only surface.

Living document. Expand as flows land. Do not add speculative surface area.

## Terminology

One verb family across product. No synonyms, no mixing.

| Action          | Use                          | Never                             |
| --------------- | ---------------------------- | --------------------------------- |
| Enter product   | **Continue with email**      | Sign in, Log in, Login, Submit    |
| Confirm identity| **Verify** / Verify email    | Confirm, Activate, Authorize      |
| Exit session    | **Sign out**                 | Log out, Logout, Exit             |

Rules:

- Sentence case. "Sign out", not "Sign Out". "Verify email", not "Verify Email".
- Two words as verb (`Sign out`). Hyphenated as noun/adj (`signed-out state`).
- "Continue" is state-neutral. Same copy for new and returning users — Supabase `signInWithOtp` creates or signs in based on email.
- Error copy never reveals which input was wrong. One message: "That code didn't work. Try again or request a new one."

## Routes

Route group `(auth)` keeps auth pages out of the app shell layout; URLs stay warm.

| URL           | File                                            | Purpose                                 |
| ------------- | ----------------------------------------------- | --------------------------------------- |
| `/continue`   | `apps/dashboard/app/(auth)/continue/page.tsx`   | Single entry for new + returning users  |
| `/verify`     | `apps/dashboard/app/(auth)/verify/page.tsx`     | Enter 6-digit code after email sent     |
| `/signed-out` | `apps/dashboard/app/(auth)/signed-out/page.tsx` | Landing after sign-out                  |

One door. No `/signin`, `/signup`, `/login`, `/reset-password`.

## Flows

### Continue (new or returning)

```
/continue → enter email
         → Supabase sends email with 6-digit code + magic link
         → /verify → paste code OR click link in email
         → if first sign-in → /onboarding → /dashboard
         → else → /dashboard
```

`signInWithOtp({ shouldCreateUser: true })` creates account for unknown email, signs in for known email. Branch on `user.created_at` to route first-timers through onboarding.

### Verify

```
/verify → 6-digit code input (auto-focused, auto-submit on 6th digit)
       → success → /dashboard (or /onboarding if first sign-in)
```

Resend CTA with 60s cooldown. "Didn't get it? Check your spam folder." helper text after 30s.

### Sign out

```
Avatar menu → Sign out → /signed-out (toast: "You've signed out")
```

## Copy cascade

Canonical across all auth surfaces. Deviation requires updating this table.

| Surface                         | Text                                                     |
| ------------------------------- | -------------------------------------------------------- |
| Marketing nav link              | **Continue** → routes to `/continue`                     |
| `/continue` heading             | **Continue to Stockfolio**                               |
| `/continue` subheading          | Enter your email. We'll send you a code.                 |
| Email field label               | Your email                                               |
| `/continue` primary CTA         | **Continue with email**                                  |
| `/verify` heading               | **Enter your code**                                      |
| `/verify` primary CTA           | **Continue**                                             |
| `/verify` resend link           | Resend code *(60s cooldown → "Resend in 0:42")*          |
| `/verify` error (bad code)      | That code didn't work. Try again or request a new one.   |
| Avatar menu item                | **Sign out**                                             |
| `/signed-out` toast             | You've signed out.                                       |
| Verification email subject      | Your Stockfolio sign-in code                             |
| Verification email CTA button   | **Continue to Stockfolio**                               |

## Decisions

| Decision                 | Value                                                  | Why                                                         |
| ------------------------ | ------------------------------------------------------ | ----------------------------------------------------------- |
| Provider                 | Supabase Auth                                          | Already in stack (`@repo/supabase`), RLS integration free   |
| Primary method           | Email OTP + magic link (Supabase default)              | No OAuth setup friction; no password surface (UX-208/UX-614)|
| Password support         | None                                                   | Eliminates reset flow, strength meter, breach check, policy |
| Email verification       | Built into sign-in (OTP is the verification)           | Single roundtrip; no separate confirm step                  |
| OAuth (Google etc)       | Deferred                                               | Add post-MVP when email friction shows in metrics           |
| MFA                      | Deferred                                               | Add when first real-money integration lands                 |
| Passkeys / WebAuthn      | Deferred                                               | Revisit when Supabase WebAuthn exits beta                   |
| Session storage          | HttpOnly cookies via `@supabase/ssr`                   | SSR-safe, XSS-resistant                                     |
| User enumeration defense | Same response whether email exists or not              | OTP flow handles this by design                             |

## Out of scope (for now)

- Continue with Google / Apple / GitHub (any OAuth)
- Email + password
- Passkeys / WebAuthn
- SMS / phone verification
- MFA layer
- SSO / SAML
- Org/team accounts
- Account deletion UI
- Session device management

Add each above the line when it lands. Do not pre-build.

## Related

- [`docs/deployment.md`](./deployment.md) — env vars, Supabase project ref
- [`packages/supabase`](../packages/supabase) — client + generated types
