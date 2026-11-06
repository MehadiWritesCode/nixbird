# User Account

**URL:** `/account/profile` (login required)
**Files:** `app/(account)/*`, `components/account/*`, `lib/queries/account.ts`, `lib/actions/userActions/userProfile.ts`

The account area is one page with tabs. `/account/orders` just redirects to the profile page.

## Tabs

| Tab | What it has |
| --- | --- |
| Profile | Full name, phone, email (read only), avatar |
| Addresses | Saved addresses (add, delete, set default) — see [addresses.md](../04-buying/addresses.md) |
| Orders | Order list, live timeline, invoice — see [orders.md](../04-buying/orders.md) |
| Coupons | Welcome coupon status — see [coupons.md](../04-buying/coupons.md) |

## Data Loading

The page loads profile, addresses and orders at the same time on the server (`getUserProfile`, `getUserAddresses`, `getUserOrders`). Each of these returns an empty result if the user is not logged in. The account layout wraps pages in a React Query provider.

## Edit Profile

`saveProfileAction(fullName, phone)`

| Field | Rule |
| --- | --- |
| Full name | 2–80 characters |
| Phone | Bangladesh number. Optional `+88` or `88` at the start, then `01[3-9]` and 8 digits |

Only the logged-in user's own row is updated.

## Avatar Upload

`uploadAvatarAction(formData)`

| Rule | Value |
| --- | --- |
| Allowed types | JPEG, PNG, WebP, GIF |
| Max size | 5 MB |
| Storage | Supabase bucket `avatars`, file `avatars/<userId>.webp` (replaced each time) |

The public URL is saved in `profiles.avatar_url`.

## Sign Out

The navbar user menu uses `useAuth().signOut()`.
