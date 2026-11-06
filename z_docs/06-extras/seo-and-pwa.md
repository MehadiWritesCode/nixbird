# SEO and PWA

## SEO

| Item | Where | Notes |
| --- | --- | --- |
| Page titles | Root layout | Default "Nixbird — Premium Minimal Fashion", pages use `%s \| Nixbird` |
| Per-page metadata | Shop, category, product pages | Title, description, Open Graph, Twitter card |
| Product image for sharing | Product page | Cloudinary URL changed to 1200×630 |
| Sitemap | `app/sitemap.ts` → `/sitemap.xml` | Home, About, Contact, all department / category / product pages. Rebuilt hourly. |
| Robots | `app/robots.ts` → `/robots.txt` | Allows `/`, blocks `/admin/`, `/account/`, `/api/` |
| Private pages | Cart, checkout, account, admin | `robots: { index: false }` in each page |

**Important:** the root layout currently sets `robots: { index: false, follow: false }` for the **whole site** (comment says "need true later"). Search engines will not index the site until you change it to `true`. See [known-issues.md](../07-reference/known-issues.md).

## PWA (installable app)

| File | Job |
| --- | --- |
| `public/manifest.json`, `public/site.webmanifest` | App name, colors, icons, standalone display |
| `public/sw.js` | Service worker |
| `components/providers/PWARegister.tsx` | Registers the service worker |
| `app/offline/page.tsx` | "You're offline" page |

### Service Worker

- On install it caches: `/`, `/men`, `/women`, `/offline`, `/manifest.json`.
- It skips non-GET requests and anything with `/api/`, `supabase`, `cloudinary`, or `vercel` in the URL.
- For other requests it tries the **network first**, saves a copy, and if the network fails it uses the saved copy or the offline page.
- Cache name is `nixbird-v1`. Change the name when you want to clear old caches.

## Fonts and Theme

Cormorant Garamond (headings) and DM Sans (body) from Google Fonts. Theme color `#0a0a0a`.
