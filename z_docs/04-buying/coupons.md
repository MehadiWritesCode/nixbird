# Coupons

There are two kinds, stored in `coupons.coupon_type`:

| Type | Meaning |
| --- | --- |
| `manual` | A code that the admin creates and shares (e.g. `EID100`) |
| `first_login` | The **welcome coupon** shown to new users |

## Coupon Fields

`code`, `description`, `discount_type` (`fixed` = ৳ amount, `percent` = %), `discount_value`, `max_discount_amount` (cap for percent coupons), `min_order_amount`, `valid_from`, `valid_until`, `max_uses_total`, `max_uses_per_user`, `is_active`.

Admin form defaults: fixed ৳50 off, minimum order ৳399, 1 use per user.

## Using a Coupon at Checkout

1. Customer types the code in the coupon box. It is turned to UPPERCASE.
2. Browser calls the database function `validate_coupon(code, user_id, order_total)`.
3. If valid, the discount shows in the summary. The coupon can be removed.
4. When the order is placed, the **server checks the coupon again** with the real subtotal. If it is no longer valid the order is still placed, without discount.
5. After the order is created, a row is added to `coupon_usages` (coupon, user, order, discount).

Files: `components/checkout/checkoutSections/CouponInput.tsx`, `components/checkout/hooks/useCupon.ts`.

## Welcome Coupon

**Files:** `components/providers/WelcomeCouponProvider.tsx`, `components/home/WelcomeCuponModal.tsx`, `lib/actions/userActions/firstCoupon.ts`

Flow:

1. On every page load, `getWelcomeCouponState()` finds the **latest active** `first_login` coupon that is currently valid.
2. **Logged-in user:** shown if they never claimed one, or if the admin made a **newer** welcome coupon than the one they claimed.
3. **Guest:** shown if not seen before (remembered in `localStorage` as `coupon_seen_<id>`).
4. Guest clicks the button → saved in `sessionStorage`, sent to login, and the modal shows again after login.
5. Logged-in user clicks the button → `claim_first_login_coupon` runs, and the code is copied to the clipboard.
6. The profile fields `first_login_coupon_claimed` and `first_login_coupon_id` record what was claimed.

## My Coupons (Profile → Coupons)

`getUserCoupons()` lists active welcome coupons and marks which one the user already claimed. `claimCouponAction(couponId)` marks a coupon as claimed on the profile.

## Admin Coupon Page

**URL:** `/admin/cupons` (note the spelling `cupons`)
**Files:** `components/admin/coupon/CouponManager.tsx`, `CouponForm.tsx`, `lib/actions/adminActions/adminCupon.ts`

| Action | Notes |
| --- | --- |
| Create / Edit | Duplicate code → "A coupon with this code already exists." |
| Toggle active | Turn on or off without deleting |
| Delete | Blocked if the coupon was already used in an order |
| Random code button | Makes a 6-character code |
| List | Shows usage count, expiry state, filter: all / active / inactive |

Every admin coupon action checks that the caller is an admin first.
