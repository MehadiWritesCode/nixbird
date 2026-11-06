# Facebook Catalogue Feed

**URL:** `GET /api/fb-catalogue/feed?token=<FB_FEED_SECRET>`
**File:** `app/api/fb-catalogue/feed/route.ts`

A product feed (TSV format) that Facebook / Meta Commerce can read to build a catalogue.

## Security

- `FB_FEED_SECRET` **must** be set. If not, every request returns 500.
- The `token` query value is compared with a constant-time check.
- Rate limited as a strict route.

## What Is in the Feed

One row **per variant that has stock** (`id` = `<productId>_<variantId>`), or one row for a product with no variants.

Columns: id, title (`Name - Color / Size`), description, availability, condition, price (e.g. `1200.00 BDT`, uses the discount price when present), link, image_link (variant image or first product image), additional_image_link (up to 9), brand (`NEXT_PUBLIC_BRAND_NAME`), google_product_category, gender, size, color, quantity.

Gender comes from the category (`men` → male, `women` → female, else unisex). Product category is always "Apparel & Accessories > Clothing".

The response is never cached (`force-dynamic`).

## Check

The product link in the feed is `SITE_URL/products/<slug>`, but product pages in this app live at `/<department>/<gender>/<category>/<slug>`. See [known-issues.md](../07-reference/known-issues.md).
