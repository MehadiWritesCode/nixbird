# Product Details Page

**URL:** `/[department]/[gender]/[category]/[slug]`
**Main files:** `app/(shop)/[department]/[gender]/[category]/[slug]/page.tsx`, `components/product/ProductDetails/*`, `components/product/hooks/useProductDetail.ts`

## What the Page Shows

| Part | Details |
| --- | --- |
| Image gallery | Big image, thumbnails, arrows, swipe on mobile, auto-play every 4 seconds (stops when the user touches it), click to zoom |
| Name and price | Shows regular price, discount price, and discount % when `discount_price < price` |
| Stock text | "In stock — N left" or "Out of stock" (sum of all variants) |
| Size selector | Sizes sorted S, M, L, XL, XXL. Out-of-stock sizes are marked. |
| Color selector | Shows only colors for the chosen size. Picking a color with its own image moves that image to the front. |
| Add to Cart | Adds 1 item and opens the cart drawer |
| Buy Now | Adds 1 item and goes to `/checkout` |
| Wishlist heart | Add or remove from wishlist |
| Share button | Uses the phone's share menu, or copies the link |
| Size guide | Opens a drawer with measurements |
| Accordion | Product Details, Care Instructions, Shipping & Returns |
| Reviews | See [reviews.md](reviews.md) |
| Similar products | Up to 12 from the same category and gender |
| Recently viewed | Last products the visitor opened |
| Floating contact | WhatsApp message with product name, link and price |

## Choosing a Variant

A **variant** = one size + one color + its own stock.

1. User picks a **size**. The color list updates.
2. User picks a **color**. The exact variant is now known.
3. If the user clicks Add to Cart without both, an error shows for 2.5 seconds ("Please select a size" / "Please select a color").

## Stock Rules in the Browser

Before adding to cart the page checks:

```
quantity already in cart  >=  stock of this variant  →  blocked
```

Messages: "This variant is out of stock" or "Only N available — you already have X in your cart".

This is only a friendly check. The real stock check happens again on the server when the order is placed (see [checkout.md](../04-buying/checkout.md)).

## SEO

- Page title is the product name.
- Description is the product description, or a default sentence.
- Open Graph image is the first product image, resized to 1200×630 using Cloudinary.
- Canonical URL is built from `NEXT_PUBLIC_SITE_URL`.

## Tracking

- `ViewContent` event when the page opens.
- `AddToCart` event when the user adds or taps Buy Now.

See [analytics-tracking.md](../06-extras/analytics-tracking.md).

## Recently Viewed

- Saved in `localStorage` key `nixbird_recently_viewed`.
- Keeps the latest **6**. The current product is hidden from the list.
- Data from storage is cleaned before use (`lib/validator/product/recentlyViewed.ts`).
