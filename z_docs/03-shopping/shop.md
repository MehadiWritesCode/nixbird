# Shop (Browsing Products)

## URLs

Products are organised as **Department → Gender → Category → Product**.

| URL | Page | Example |
| --- | --- | --- |
| `/` | Home | |
| `/shop` | All products | |
| `/[department]/[gender]` | One department for men or women | `/clothing/men` |
| `/[department]/[gender]/[category]` | One category | `/clothing/men/t-shirt` |
| `/[department]/[gender]/[category]/[slug]` | One product | `/clothing/men/t-shirt/black-tee` |

- `gender` can only be `men` or `women`. Anything else shows a 404.
- Departments and categories come from the database, so the navbar and pages update when the admin adds new ones.
- Use `ROUTES.department(...)`, `ROUTES.category(...)`, `ROUTES.product(...)` from `constants/routes.ts` to build these links.

## Home Page (`/`)

Sections in order:

1. Hero
2. Featured categories (built from the departments in the database)
3. New arrivals (latest 8 active products)
4. Featured products (up to 8 products where `is_featured = true`)
5. Brand story
6. Trust bar

New arrivals and featured products load separately with a 5 second timeout. If one fails, only that section shows an error message and the rest of the page still works.

## Product List Pages

All list pages use the same component: `components/product/ProductGrid/ProductGrid.tsx`.

- First **20** products are loaded on the server.
- More products load when the user scrolls to the bottom (or clicks "load more"), from `GET /api/products`.
- Filters and sorting work on the loaded products. See [filters-and-sorting.md](filters-and-sorting.md).

## Data Functions (`lib/queries/products.ts`)

| Function | Returns |
| --- | --- |
| `getNewArrivals(limit)` | Latest active products |
| `getFeaturedProducts()` | Active + featured, max 8 |
| `getAllProductsPaginated(page, limit)` | All active products |
| `getProductsByDepartmentAndGender(dept, gender, page, limit)` | Department list |
| `getProductsByCategory(dept, gender, category, page, limit)` | Category list |
| `getProductBySlug(slug)` | One product with category and variants |
| `getSimilarProducts(category, gender, excludeId, limit)` | Up to 12 in the same category |
| `searchProducts(query)` | Search (see [search.md](search.md)) |
| `getAllProducts()` | Slugs only, for static pages and sitemap |

Only products with `is_active = true` are ever shown to customers. Every list is sorted newest first.

## Caching

Shop pages use `revalidate = 3600` (rebuilt at most once an hour). They are also rebuilt immediately when an admin creates, edits, or deletes a product or category (the admin actions call `revalidatePath`). You can also call `POST /api/revalidate` with the `x-webhook-secret` header.

Pages are pre-built at deploy time with `generateStaticParams` for all departments, categories and products.

## Layout

`app/(shop)/layout.tsx` loads all departments with their men and women categories, then gives them to the **Navbar** (mega menu). It also renders the **Footer**.

## Size Guide

Each product can open a size guide drawer. Tables are in `constants/sizeguide.ts` (t-shirt, shirt, jersey, kids). The right table is picked from the category slug.
