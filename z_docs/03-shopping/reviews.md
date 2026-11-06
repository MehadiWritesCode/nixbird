# Product Reviews

**File:** `components/product/ProductDetails/ReviewSection.tsx`
**Table:** `reviews`

## What Customers See

- Average rating (stars) and total count.
- A bar for each star level (5 to 1) showing how many reviews.
- A list of reviews, newest first. Each shows name, stars, comment, date, and a "Verified purchase" badge when `is_verified_purchase` is true.

## Writing a Review

| Who | Needs |
| --- | --- |
| Logged-in user | Stars (required), comment (optional). Name comes from their profile. |
| Guest | Stars (required), **name (required)**, comment (optional) |

Errors: "Please select a rating." and "Please enter your name."

The review is inserted directly from the browser into the `reviews` table with the Supabase client. So **RLS policies on `reviews` decide who may insert**.

## Verified Purchase

The review form does **not** set `is_verified_purchase`. The column exists and the badge is shown when it is true, so it must be set by something else (for example a database rule or by hand). Check your database if you rely on this badge.

## Admin

Admins can see all reviews and delete them. See [admin-reviews.md](../05-admin/admin-reviews.md).
