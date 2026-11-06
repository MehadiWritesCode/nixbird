# Admin Panel

**URL:** `/admin/...` (admin only — see [roles-and-permissions.md](../02-auth-and-account/roles-and-permissions.md))
**Layout:** `app/(admin)/layout.tsx` with `components/admin/ui/AdminSidebar.tsx`

## Pages

| Menu item | URL | Doc |
| --- | --- | --- |
| Dashboard | `/admin/dashboard` | this file |
| Products | `/admin/products` | [admin-products.md](admin-products.md) |
| Orders | `/admin/orders` | [admin-orders.md](admin-orders.md) |
| Categories | `/admin/categories` | [admin-categories.md](admin-categories.md) |
| Users | `/admin/users` | [admin-users.md](admin-users.md) |
| Coupons | `/admin/cupons` | [coupons.md](../04-buying/coupons.md) |
| Reviews | `/admin/reviews` | [admin-reviews.md](admin-reviews.md) |

On mobile the sidebar becomes a top bar.

## Dashboard

`getDashboardStats()` in `lib/queries/admin.ts` returns:

| Card / chart | How it is calculated |
| --- | --- |
| Total products | Count of **active** products |
| Total orders | Count of all orders |
| Total users | Count of profiles |
| Revenue | Sum of `total_price` for all orders that are **not cancelled** |
| Recent orders | Latest 5 orders with customer name |
| Status counts | Number of orders in each of the 6 statuses (bar chart and pie chart) |

Charts use Recharts (`components/admin/DashboardAdmin.tsx`).

## New Order Notifications

**Hook:** `components/admin/hooks/useAdminNotification.ts`
**UI:** `components/admin/ui/AdminNotification.tsx`

- Listens with Supabase Realtime for new rows in `orders`.
- Shows a bell with an unread count and a list: "New order #ABCD1234 — ৳1,500".
- Also shows a **browser notification** if the admin allowed it.
- Mark one read, mark all read, or clear all. Keeps the latest 50 (only in memory, lost on refresh).

## Loading States

`app/(admin)/admin/loading.tsx` shows a skeleton while pages load.

## Rules for Every Admin Feature

- Every query and action calls `requireAdmin()` first.
- Product and category changes refresh the shop pages (`revalidatePath`) so customers see updates fast.
