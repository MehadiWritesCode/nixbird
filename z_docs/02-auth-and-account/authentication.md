# Authentication

Nixbird has **no passwords**. People sign in in one of two ways:

1. **Magic link** — enter email, click the link sent to the inbox.
2. **Google** — one-click Google login.

Supabase Auth does the real work. A new user is created automatically the first time they sign in (`shouldCreateUser: true`).

## Sign-in Flow

### Magic link

```
Login page ──> Turnstile token ──> POST /api/auth/magic-link
                                      │ 1. validate email + token (Zod)
                                      │ 2. block disposable emails
                                      │ 3. clean the callback URL
                                      │ 4. Supabase sends email
                                      ▼
User clicks link in email ──> /auth/callback?code=...
                                      │ exchange code for session
                                      ▼
                              redirect to the page they wanted
```

### Google

The browser calls `supabase.auth.signInWithOAuth({ provider: "google" })`. Google sends the person back to `/auth/callback`, which does the same code exchange.

## Session

- The session is stored in **cookies** by `@supabase/ssr`.
- `proxy.ts` runs on every request and calls `supabase.auth.getUser()`. This checks the token with Supabase and refreshes the cookie if needed.
- Always use `getUser()` on the server. It is safer than `getSession()`, which only reads the cookie.

## Where Auth Is Checked

There are several layers, so one failure does not open the door.

| Layer | File | What it does |
| --- | --- | --- |
| Request gate | `proxy.ts` | Sends guests away from `/account`, `/checkout`, `/api/track`. Sends non-admins away from `/admin`. Sends logged-in users away from `/login`. |
| Layout gate | `app/(account)/layout.tsx`, `app/(admin)/layout.tsx` | Calls `requireUser()` / `requireAdmin()` |
| Page gate | `checkout/page.tsx`, profile page, dashboard page | Same checks again |
| Action gate | Every server action and API route | Checks the user again. Never trusts the browser. |
| Database gate | Supabase RLS | Final check inside the database |

## Helper Functions

| Function | File | Returns |
| --- | --- | --- |
| `requireUser()` | `lib/validator/auth/userAuth.ts` | `{ authorized: true, user }` or `{ authorized: false, redirectTo: "/login" }` |
| `requireAdmin()` | `lib/validator/auth/adminAuth.ts` | `{ authorized: true, userId }` or a redirect target (`/login` if guest, `/` if not admin) |
| `checkAdminRole(supabase, userId)` | same | `true` if `profiles.role === 1` |
| `useAuth()` | `components/auth/hooks/useAuth.ts` | Browser hook: `user`, `role`, `isAdmin`, `loading`, `signOut()` |

## Sign Out

`useAuth().signOut()` calls Supabase sign out, clears state, and goes to `/`.

## Redirects After Login

- Default: `/account/profile`.
- The wanted page is passed as `callbackUrl`. It is checked so only paths on your own site are allowed (no open redirect).
- If the person is already logged in and opens `/login`, they are sent to `/account/profile`.

## Related

- [login.md](login.md) — the login screen
- [roles-and-permissions.md](roles-and-permissions.md)
- [security.md](../07-reference/security.md)
- [known-issues.md](../07-reference/known-issues.md) — a redirect mismatch affects "go back to checkout after login"
