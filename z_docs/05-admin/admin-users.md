# Admin: Users

**URL:** `/admin/users`
**Files:** `components/admin/users/UserManager.tsx`, `lib/actions/adminActions/adminUsers.ts`, `getAdminUsers` in `lib/queries/admin.ts`

## What It Shows

Every user: name, phone, email, avatar, role, join date. There is a search box and a role filter (all / admin / user). Emails come from Supabase Auth (they are not in `profiles`), loaded with the service role key in pages of 1000 (up to 20 pages).

## Change a Role

`toggleUserRole(userId, currentRole)`

- Admin becomes user, user becomes admin.
- You **cannot change your own role**.
- Done with the service role key (normal users cannot edit roles).

## Safety

Only admins can load this list. The service role key is used only on the server.
