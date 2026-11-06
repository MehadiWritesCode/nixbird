# Environment Variables

Put these in `.env.local` (local) or in Vercel settings (production). Keys starting with `NEXT_PUBLIC_` are visible in the browser. Never put secrets in a `NEXT_PUBLIC_` key.

## Required

| Key | Used for |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only admin key (reads user emails, changes roles, courier updates). Keep secret. |
| `NEXT_PUBLIC_SITE_URL` | Your site URL (no trailing slash). Used in magic link, sitemap, emails, product feed. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile widget on the login page |

## Images (Cloudinary)

| Key | Used for |
| --- | --- |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloud name |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Upload preset |
| `CLOUDINARY_API_KEY` | Server upload |
| `CLOUDINARY_API_SECRET` | Server upload |

## Email and Contact

| Key | Used for |
| --- | --- |
| `RESEND_API_KEY` | Order status emails |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp order message and contact button |
| `NEXT_PUBLIC_BKASH_NUMBER` | Number shown on checkout for bKash payment |

## Security

| Key | Used for |
| --- | --- |
| `UPSTASH_REDIS_REST_URL` | Rate limiting. If missing, rate limiting is skipped. |
| `UPSTASH_REDIS_REST_TOKEN` | Rate limiting |
| `IPQS_API_KEY` | IP fraud check on every request |
| `REVALIDATE_SECRET` | Protects `/api/revalidate` |

## Courier (Steadfast)

| Key | Used for |
| --- | --- |
| `STEADFAST_ENABLED` | Set to `true` to allow shipping from admin. Anything else blocks it. |
| `STEADFAST_BASE_URL` | Steadfast API base URL |
| `STEADFAST_API_KEY` | Steadfast API key |
| `STEADFAST_SECRET_KEY` | Steadfast secret key |
| `WEBHOOK_SECRET` | Token that Steadfast sends to `/api/webhook/steadfast` |

## AI Chat

| Key | Used for |
| --- | --- |
| `GROQ_API_KEY` | Chat assistant and product compare AI |

## Marketing

| Key | Used for |
| --- | --- |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 |
| `NEXT_PUBLIC_FB_PIXEL_ID` | Meta Pixel and Conversions API |
| `FB_CAPI_ACCESS_TOKEN` | Meta Conversions API token |
| `FB_FEED_SECRET` | Token for the Facebook catalogue feed URL |
| `NEXT_PUBLIC_BRAND_NAME` | Brand name in the Facebook feed |

## Notes

- The old `README.md` lists `TURNSTILE_SECRET_KEY`, but the code does not read it. The Turnstile secret is set inside the Supabase Auth captcha settings.
- The old `README.md` does not list `GROQ_API_KEY`, `WEBHOOK_SECRET`, or the `STEADFAST_*` keys, but the code needs them.
