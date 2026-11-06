# Database

The database is Supabase (PostgreSQL). Types are in `types/database.types.ts`.

## Tables

### Catalog

| Table | Important columns | Notes |
| --- | --- | --- |
| `departments` | `name`, `slug`, `sort_order`, `is_active` | Top level, e.g. Clothing, Shoes |
| `categories` | `name`, `slug`, `department_id`, `gender` (`men`/`women`), `sort_order`, `is_active` | Belongs to a department. **Gender lives here, not on the product.** |
| `products` | `name`, `slug`, `description`, `price`, `discount_price`, `images[]`, `category_id`, `is_active`, `is_featured`, `search_vector` | `slug` is unique |
| `product_variants` | `product_id`, `size`, `color`, `color_hex`, `stock`, `image_url` | One row per size + color. **Stock is stored here.** |
| `reviews` | `product_id`, `user_id` (null for guest), `guest_name`, `rating`, `comment`, `is_verified_purchase` | |

### Users

| Table | Important columns | Notes |
| --- | --- | --- |
| `profiles` | `id` (same as auth user id), `full_name`, `phone`, `avatar_url`, `role` (0 user, 1 admin), `tier`, `first_login_coupon_claimed`, `first_login_coupon_id` | One row per user |
| `addresses` | `user_id`, `full_name`, `phone`, `label` (home/office/other), `address_line`, `division`, `district`, `upazila`, `union_name`, `is_default` | |

### Orders

| Table | Important columns | Notes |
| --- | --- | --- |
| `orders` | `user_id`, `address_id`, `total_price`, `status`, `payment_method` (`cod`/`bkash`), `bkash_trx_id`, `notes`, `coupon_id`, `discount_amount`, `steadfast_consignment_id`, `steadfast_tracking_code`, `delivery_status` | |
| `order_items` | `order_id`, `product_id`, `variant_id`, `product_name`, `product_image`, `size`, `color`, `quantity`, `price` | Name, image and price are **copied** at order time, so old orders stay correct even if the product changes. |
| `order_tracking_events` | `order_id`, `status`, `note`, `created_at` | Timeline shown to the customer |

### Coupons

| Table | Important columns |
| --- | --- |
| `coupons` | `code`, `description`, `discount_type` (`fixed`/`percent`), `discount_value`, `max_discount_amount`, `min_order_amount`, `valid_from`, `valid_until`, `max_uses_total`, `max_uses_per_user`, `coupon_type` (`manual`/`first_login`), `is_active` |
| `coupon_usages` | `coupon_id`, `user_id`, `order_id`, `discount_applied`, `used_at` |

### Marketing

| Table | Purpose |
| --- | --- |
| `capi_events` | Log of events sent to Meta (`event_name`, `event_id`, `success`, `error`, `user_ip`) |

## How Tables Connect

```
departments ─┐
             └─< categories ─< products ─< product_variants
                                  │
                                  └─< reviews

auth user ── profiles ─< addresses
                 │
                 └─< orders ─< order_items
                       │
                       ├─< order_tracking_events
                       └─< coupon_usages >─ coupons
```

## Database Functions (RPC)

These run inside Supabase. The SQL is not in the project, so keep your own copy.

| Function | What it does | Called from |
| --- | --- | --- |
| `create_order_atomic(...)` | Creates the order, its items, and reduces stock in **one safe step**. If stock is not enough it fails with `insufficient_stock`. Returns the new order id. | `placeOrder` |
| `validate_coupon(code, user_id, order_total)` | Checks the coupon and returns `valid`, `discount_amount`, `coupon_id`, etc. | Checkout coupon box and `placeOrder` |
| `claim_first_login_coupon()` | Marks the welcome coupon as claimed for the current user | Welcome coupon modal |
| `search_products_smart(search_query, result_limit)` | Smart search (uses trigram matching) | Search, compare, outfit builder |
| `deduct_stock(variant_id, quantity)` | Reduces stock for one variant | Defined in DB types (not called directly in the app code) |

## Storage

| Bucket | Used for |
| --- | --- |
| `avatars` (Supabase) | Profile pictures, saved as `avatars/<userId>.webp` |
| Cloudinary folder `nixbird/products` | Product images |
