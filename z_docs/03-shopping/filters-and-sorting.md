# Filters, Sorting and Load More

**Files:** `components/product/ProductGrid/` (`ProductGrid.tsx`, `FilterPanel.tsx`, `FilterDrawer.tsx`, `TopProductFilter.tsx`), `lib/utils/filter.ts`

## Filters

| Filter | Values |
| --- | --- |
| Category | Any category in the current department and gender |
| Size | S, M, L, XL, XXL (a product matches if any variant has that size) |
| Price | Under ৳500, ৳500–1,000, ৳1,000–2,000, Above ৳2,000 |
| In stock | Only products with stock |
| On sale | Only products with a discount price |

## Sorting

| Option | Meaning |
| --- | --- |
| Newest | Default. Newest first. |
| Price: Low to High | Uses discount price if there is one |
| Price: High to Low | Uses discount price if there is one |

## How the UI Works

- Desktop: filter panel on the side.
- Mobile: filter drawer that slides in.
- Selected filters appear as small tags that can be removed one by one.
- "Clear filters" resets everything.

## Important to Know

- Filters and sorting run **in the browser** on the products that are already loaded.
- Page size is **20** (`PAGE_SIZE`).
- When the user scrolls to the end of the grid, the next page is fetched from `GET /api/products` with `department`, `gender`, `category` (or `all=true`), `page` and `limit`. The browser asks for the next page using the number of products already loaded.
- If the user filters before all pages are loaded, products not yet loaded are not part of the filter.

## API Rules (`GET /api/products`)

| Parameter | Rule |
| --- | --- |
| `page` | Positive number, default 1 |
| `limit` | 1–50, default 20 |
| `gender` | Must be `men` or `women` |
| `department`, `category` | Lowercase letters, numbers, hyphens only |
| `all=true` | All products |
| `q` | Search (see [search.md](search.md)) |

Errors use this shape: `{ "error": { "message": "...", "code": "..." } }`.
