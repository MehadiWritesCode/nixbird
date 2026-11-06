# Product Compare

**URL:** `/compare`
**Files:** `components/compare/*`, `app/api/compare/recommendation/route.ts`, `app/api/search/route.ts`

## How It Works

1. User searches and picks **two products** (search uses `GET /api/search`, debounce 300 ms).
2. The app loads each product's variants and stock (`enrichProduct`).
3. A comparison table shows, with a winner marked for each row:
   - price (after discount) and savings
   - total stock
   - available sizes
   - colors
4. An **AI recommendation** is requested (`POST /api/compare/recommendation`).

## AI Recommendation

**Body:** `{ productA: { name, price, category }, productB: { ... } }`

- Uses Groq model `llama-3.1-8b-instant`.
- To reduce bias from product order, the server makes **3 calls**: normal order, flipped order, and a random order.
- Results are combined by **majority vote**: overall winner, budget pick, premium pick, average scores, and a verdict. Each metric (fabric, comfort, color, premium feel, best for, value) is voted too.
- The prompt is written for **football jerseys**, so it works best for jersey products.
- The AI only sees names, prices and categories. Its text about fabric and quality is an **estimate**, not real product data.

Errors: 400 if a product or name is missing, 500 if the AI result is not usable.
