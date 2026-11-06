# Admin: Products

**URLs:** `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`
**Files:** `components/admin/products/*`, `components/admin/hooks/useProductForm.ts`, `lib/actions/adminActions/productActions.ts`, `lib/queries/admin.ts`

## Product List

- Search box.
- Each card shows image, name, price, total stock, number of variants, active / featured state.
- Actions: edit, **activate / deactivate**, delete (asks for confirmation), copy product link.
- Open the variants panel to **change stock** of one variant or **delete** a variant.

Hidden products (inactive) do not show in the shop.

## Add / Edit Product Form

| Field | Rule |
| --- | --- |
| Name | Required |
| Slug | Auto-created from the name when adding. Lowercase letters, numbers, hyphens. At least 3 characters. Must be **unique**. The form checks availability while typing. |
| Description | Optional |
| Price | Number > 0 |
| Discount price | Optional. Must be > 0 and **less than** price |
| Category | Required. Must be an **active** category. Gender comes from the category. |
| Images | At least 1. Up to **6**. Drag to reorder. First image is the main image. |
| Variants | At least 1. Pick sizes (S, M, L, XL, XXL), then give each a color name, color code, stock, and optional image |
| Active | Show in shop |
| Featured | Show in the home page "Featured" section |

Rules are checked in the browser (`validateProductForm`) and again on the server (`validatePayload` in `productActions.ts`). Stock must be a whole number ≥ 0. Every variant needs a color.

## Images

- The browser compresses each image to **WebP**, max width 1200 px, quality 0.8.
- The browser then uploads **directly to Cloudinary** (folder `nixbird/products`) using the upload preset.
- There is also a server route `POST /api/upload` (admin only, 5 MB, JPEG/PNG/WebP/AVIF), but the product form does not use it right now.

## Actions

| Action | Does |
| --- | --- |
| `createProduct(payload, variants)` | Validates, checks slug and category, inserts product, then variants. If variants fail the product is **deleted again** (rollback). |
| `updateProductWithVariants(id, payload, variants)` | Updates the product, **deletes all old variants and inserts the new list** |
| `deleteProduct(id)` | Deletes the product |
| `toggleProductActive(id, isActive)` | Show / hide |
| `updateVariantStock(variantId, stock)` | Whole number ≥ 0 |
| `deleteVariant(variantId)` | Removes one variant |

After each change the shop pages are refreshed (home, department, category, product pages, admin list).

## Careful

Editing a product re-creates its variants, so variant ids change. See [known-issues.md](../07-reference/known-issues.md).
