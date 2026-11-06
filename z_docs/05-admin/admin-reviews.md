# Admin: Reviews

**URL:** `/admin/reviews`
**Files:** `components/admin/reviews/ReviewManager.tsx`, `lib/actions/adminActions/deleteReview.ts`, `getAdminReviews` in `lib/queries/admin.ts`

## What It Shows

All reviews, newest first: rating, comment, reviewer (profile name or guest name), verified purchase flag, date, and the product name. There is a search box.

## Delete a Review

`deleteReview(id)` — admin only (asks "Delete this review?" first). If the caller is not admin they are redirected.

There is no edit or approve step. Reviews appear on the product page as soon as they are created.
