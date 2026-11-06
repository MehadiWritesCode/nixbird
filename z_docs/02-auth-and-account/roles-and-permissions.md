# Roles and Permissions

There are two roles. The role is stored in `profiles.role`.

| Role | Value | Constant |
| --- | --- | --- |
| Customer | `0` | `ROLES.USER` |
| Admin | `1` | `ROLES.ADMIN` |

Guests (not logged in) have no profile.

## What Each Person Can Do

| Action | Guest | Customer | Admin |
| --- | :---: | :---: | :---: |
| Browse shop, search, compare, outfit builder | ✅ | ✅ | ✅ |
| Use cart and wishlist (saved in browser) | ✅ | ✅ | ✅ |
| Write a review | ✅ (needs a name) | ✅ | ✅ |
| Use AI chat | ✅ (lower rate limit) | ✅ | ✅ |
| Checkout and place order | ❌ | ✅ | ✅ |
| View profile, addresses, own orders, invoice | ❌ | ✅ | ✅ |
| Open `/admin/...` | ❌ | ❌ | ✅ |
| Manage products, categories, orders, coupons, reviews, users | ❌ | ❌ | ✅ |
| Upload product images | ❌ | ❌ | ✅ |
| Send order status emails / ship with Steadfast | ❌ | ❌ | ✅ |

## How Admin Is Enforced

1. `proxy.ts` checks the role for any `/admin` URL.
2. `app/(admin)/layout.tsx` calls `requireAdmin()`.
3. Each admin query and action calls `requireAdmin()` again.
4. Admin APIs (`/api/upload`, `/api/send-order-email`, `/api/steadfast/ship`) return **403** if not admin.

## Change a Role

- Admin Users page → toggle button. See [admin-users.md](../05-admin/admin-users.md).
- You **cannot change your own role** (blocked in the code).
- The change is done with the service role key, because normal users are not allowed to edit roles.
