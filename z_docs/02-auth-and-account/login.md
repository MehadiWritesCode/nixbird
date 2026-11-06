# Login Page

**URL:** `/login`
**Files:** `app/(auth)/login/page.tsx`, `components/auth/AuthForm.tsx`, `AuthFormIdle.tsx`, `AuthFormSent.tsx`, hooks in `components/auth/hooks/`

The same page is used for sign in and sign up. There is no separate register page.

## Screens

| Step | What the user sees |
| --- | --- |
| `idle` | Email box, "Continue" button, "Continue with Google" button |
| `sent` | "Check your inbox" message, Resend button (with countdown), Back button |

## What Happens

1. User types email and submits.
2. The invisible Turnstile check must have a token. If not ready, the app waits up to **12 seconds**. If it fails, an error is shown.
3. Browser sends `POST /api/auth/magic-link` with `email`, `turnstileToken`, `callbackUrl`.
4. On success the screen changes to `sent` and a **60 second** resend countdown starts.
5. "Resend" is disabled until the countdown ends.
6. "Back" returns to the email step and resets Turnstile.

## Hooks

| Hook | Job |
| --- | --- |
| `useTurnstile` | Keeps the Turnstile token, handles success / error / expire, can reset the widget, waits for a token |
| `useAuthForm` | Holds email, loading, error, cooldown. Has `handleSubmit`, `handleResend`, `handleBack`, `handleGoogleLogin` |
| `useAuth` | Used elsewhere (navbar) to know who is logged in |

## Server Route: `POST /api/auth/magic-link`

**Body**

```json
{ "email": "a@b.com", "turnstileToken": "...", "callbackUrl": "/checkout" }
```

**Checks in order**

1. Body is valid JSON.
2. Zod: valid email, Turnstile token not empty.
3. Disposable email check with `mailcheck.ai`. If that service is down, the check is skipped.
4. `callbackUrl` must match `^/[a-zA-Z0-9\-_/?=&#]*$`. Otherwise `/account/profile` is used.
5. Supabase `signInWithOtp` with the captcha token.

**Responses**

| Status | Body |
| --- | --- |
| 200 | `{ "ok": true }` |
| 400 | `{ "error": "..." }` (bad email, disposable email, or Supabase failed) |

## Callback: `GET /auth/callback`

Exchanges the `code` for a session, confirms the user exists, then redirects. If anything fails, the user goes back to `/login`.

## Common Problems (also told by the chat bot)

| Problem | Fix |
| --- | --- |
| Email not arriving | Check spam, wait 1–2 minutes |
| Link does not work | Links are **one-time** and best opened in the **same browser** |
| Security check error | Refresh the page |
