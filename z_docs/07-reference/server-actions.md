# Server Actions

Server actions are functions marked `"use server"`. The browser can call them, but they run on the server. Each one checks the user again.

## Customer Actions

| File | Function | Purpose |
| --- | --- | --- |
| `lib/actions/userActions/placeOrder.ts` | `placeOrder(input)` | Create an order (see [checkout.md](../04-buying/checkout.md)) |
| `lib/actions/userActions/userProfile.ts` | `saveProfileAction(fullName, phone)` | Update profile |
| | `uploadAvatarAction(formData)` | Upload avatar |
| | `addAddressAction(payload)` | Add address |
| | `deleteAddressAction(id)` | Delete address |
| | `setDefaultAddressAction(id)` | Set default address |
| `lib/actions/userActions/firstCoupon.ts` | `getWelcomeCouponState()` | Decide if the welcome modal shows |
| | `claimWelcomeCoupon()` | Claim welcome coupon |
| `lib/actions/userActions/userCouponActions.ts` | `getUserCoupons()` | List welcome coupons for the profile |
| | `claimCouponAction(couponId)` | Mark a coupon claimed |

Profile actions return `{ ok: true, data }` or `{ ok: false, error }`.
`placeOrder` returns `{ success: true, orderId }` or `{ success: false, error }`.

## Admin Actions

| File | Functions |
| --- | --- |
| `lib/actions/adminActions/productActions.ts` | `createProduct`, `updateProductWithVariants` |
| `lib/actions/adminActions/adminUpdateOrderStatus.ts` | `adminUpdateOrderStatus` |
| `lib/actions/adminActions/adminCupon.ts` | `fetchCoupons`, `createCoupon`, `updateCoupon`, `toggleCouponActive`, `deleteCoupon` |
| `lib/actions/adminActions/adminUsers.ts` | `toggleUserRole` |
| `lib/actions/adminActions/deleteReview.ts` | `deleteReview` |
| `lib/queries/admin.ts` *(also `"use server"`)* | `getDashboardStats`, `getAdminProducts`, `getProductById`, `updateProduct`, `deleteProduct`, `toggleProductActive`, `updateVariantStock`, `deleteVariant`, `getAdminOrders`, `getOrderById`, `getAdminDepartments`, `createDepartment`, `updateDepartment`, `deleteDepartment`, `getAdminCategories`, `createCategory`, `updateCategory`, `deleteCategory`, `getAdminUsers`, `getAdminReviews` |

## Other Server Actions

| File | Function | Purpose |
| --- | --- | --- |
| `components/compare/actions.ts` | `enrichProduct(product)` | Load variants and stock for compare |
| `components/outfit-builder/queries.ts` | `searchOutfitProducts(query)` | Search for outfit builder |

## Guard Helpers

`requireUser()` and `requireAdmin()` — see [authentication.md](../02-auth-and-account/authentication.md).
