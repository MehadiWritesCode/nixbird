# Search

## How It Works for the User

1. Click the search icon in the navbar. A full-screen overlay opens.
2. Type at least **2 characters**.
3. Results appear after the user stops typing for **280 ms**.
4. Results can be sorted: Relevance, Price low→high, Price high→low, Newest.
5. Clicking a product goes to its page and closes the overlay.

## Files

| File | Job |
| --- | --- |
| `components/search/SearchOverlay.tsx` | The overlay |
| `components/search/SearchBar.tsx` | Input box |
| `components/search/SortToolbar.tsx` | Sort menu |
| `components/search/ResultsBody.tsx` | Result grid |
| `components/search/hooks/useInstantSearch.ts` | Debounce + fetch + safety checks |
| `lib/search/sortProducts.ts` | Sorting in the browser |
| `types/searchTypes.ts` | Limits and types |

## Limits

| Setting | Value |
| --- | --- |
| Minimum query | 2 characters |
| Maximum query | 100 in the browser, 200 on the server |
| Debounce | 280 ms |
| Result limit | up to 48 in the browser. The server search returns up to 20. |

## Server Side

`GET /api/products?q=shirt`

- Query length 1–2 → simple `ilike` match on product name.
- Query length 3 or more → database function `search_products_smart` (typo-friendly trigram search).
- Special characters `%`, `_`, `\` are escaped.
- Response is cached for 30 seconds.
- Rate limit: 30 requests per 10 seconds per IP.

The browser also checks that the response looks like a product list before showing it.

## Another Search API

`GET /api/search?q=...` is used by the **Compare** page. It returns up to 8 products and adds `description`, `is_featured`, and `sold_count` (sum of quantities in `order_items`). See [product-compare.md](../06-extras/product-compare.md).
