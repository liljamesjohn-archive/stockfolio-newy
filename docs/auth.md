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

| URL           | File                                            | Purpose                                  |
| ------------- | ----------------------------------------------- | ---------------------------------------- |
| `/continue`   | `apps/dashboard/app/(auth)/continue/page.tsx`   | Email entry + inline confirmation state  |
| `/signed-out` | `apps/dashboard/app/(auth)/signed-out/page.tsx` | Landing after sign-out                   |

One door. No `/signin`, `/signup`, `/login`, `/reset-password`, `/verify`.

## Flows

### Continue (new or returning)

```
/continue → enter email
         → Supabase sends sign-in email (OTP code + magic link)
         → /continue swaps to OTP entry ("Enter your code")
         → code accepted OR magic link clicked → /dashboard
         → if first sign-in → /onboarding → /dashboard
```

`signInWithOtp({ shouldCreateUser: true })` creates account for unknown email, signs in for known email. Branch on `user.created_at` to route first-timers through onboarding.

OTP entry renders today as a static placeholder (visual only, submit disabled). `verifyOtp` wiring and the magic-link callback route are follow-ups tracked in #19.

### Sign out

```
Avatar menu → Sign out → /signed-out (toast: "You've signed out")
```

## Copy cascade

Canonical across all auth surfaces. Deviation requires updating this table.

| Surface                          | Text                                                     |
| -------------------------------- | -------------------------------------------------------- |
| Marketing nav link               | **Continue** → routes to `/continue`                     |
| `/continue` heading              | **Continue to Stockfolio**                               |
| `/continue` subheading           | Enter your email. We'll send you a code.                 |
| Email field label                | Your email                                               |
| `/continue` primary CTA          | **Continue with email**                                  |
| `/continue` submitting CTA       | **Sending…**                                             |
| `/continue` privacy helper       | We'll never share your email.                            |
| `/continue` rate-limit error     | Too many requests. Wait a minute, then try again.        |
| `/continue` generic server error | Something went wrong. Please try again.                  |
| `/continue` code heading         | **Enter your code**                                      |
| `/continue` code sub             | We sent a 6-digit code to `{email}`.                     |
| `/continue` code primary CTA     | **Continue**                                             |
| Avatar menu item                 | **Sign out**                                             |
| `/signed-out` toast              | You've signed out.                                       |
| Verification email subject       | Your Stockfolio sign-in code                             |
| Verification email CTA button    | **Continue to Stockfolio**                               |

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

## Server actions

Every auth mutation runs through `next-safe-action`. The action surface is split across three files in `apps/dashboard/src/actions/`:

- **`safe-action.ts`** — exports `actionClient`, the shared `createSafeActionClient` instance. Actions opt into user-facing error copy by throwing `SafeActionError("…")`; the shared `handleServerError` forwards `SafeActionError.message` to the client and collapses every other thrown error to next-safe-action's `DEFAULT_SERVER_ERROR_MESSAGE`. The field-leak rule in [Terminology](#terminology) applies to system errors too — never throw a `SafeActionError` whose copy reveals which input was wrong.
- **`schema.ts`** — central zod schemas, imported by both the client (as the RHF resolver argument) and the server (as `inputSchema`). `baseActionSchema` carries the cross-cutting optional `redirectTo` field; per-action schemas will extend it (`baseActionSchema.extend({ … })`) when post-action navigation is wired.
- **`<name>.ts`** — one file per action (e.g. `continue.ts`). Decorate with `.metadata({ name: "<area>.<verb>" })` for log correlation, `.inputSchema(<schema from schema.ts>)`, then the handler.

Pages bind to the action through `useHookFormAction(action, standardSchemaResolver(schema))` from `@next-safe-action/adapter-react-hook-form` — validation errors map back into `react-hook-form` `FieldErrors` automatically. The standard-schema resolver (not `zodResolver`) is required because the pinned `@hookform/resolvers` ↔ `zod 4.3` typed-version guard rejects `zodResolver` directly.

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
