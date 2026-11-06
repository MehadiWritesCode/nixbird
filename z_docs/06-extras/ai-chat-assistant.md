# AI Chat Assistant ("Nix")

**API:** `POST /api/chat`
**UI:** `components/ui/shared/ChatWidget.tsx` inside `FloatingContact.tsx`
**AI service:** Groq (`GROQ_API_KEY`)
**Models:** `openai/gpt-oss-120b` for normal answers, `openai/gpt-oss-20b` for quick yes/no intent checks

## What the User Sees

A floating button (can be dragged to the screen edge) with two options: **AI chat** and **WhatsApp**. The WhatsApp message changes with the page: home, product (name, price, link), cart (items and total), and so on.

The chat keeps its messages in `localStorage` key `nix_chat` (size limited) and can be cleared.

## What Nix Can Do

| Topic | Behaviour |
| --- | --- |
| General questions | Answers from a built-in prompt: login help, payment, shipping, returns, coupons, support contacts. Short replies, matches the user's language (English, Bangla, Banglish). |
| **Order status** (logged in) | Finds the user's **latest order** and shows status and tracking events |
| **Order status** (guest) | Asks for an Order ID, then looks it up |
| **Size help** | Asks for height, weight and fit (slim / regular / loose), then recommends a size from the jersey chart (XS to XXL) |

## Request Body

```json
{ "messages": [{ "role": "user", "content": "..." }], "awaitingOrderId": false, "awaitingSizeInfo": false }
```

The two `awaiting...` flags tell the server that the last bot reply asked for an order id or measurements. The server sends the flags back in its reply so the browser can keep the flow going.

## Server Flow

1. Check `GROQ_API_KEY` exists (500 if not).
2. Get the logged-in user (if any).
3. If waiting for an order id → find an id in the message (full UUID, a prefixed code, or a hex string). Words like "thanks" or "cancel" stop the flow.
4. If waiting for size info → ask the AI for a size.
5. Otherwise run two quick AI checks at once: *is this an order-tracking question?* and *is this a size question?*
6. Size question → recommend now if numbers are present (cm, kg, 5'9), else ask for them.
7. Order question → logged-in user gets the latest order, guest is asked for an id.
8. Anything else → normal AI answer (max 400 tokens).

Reply shape: `{ reply, awaitingOrderId, awaitingSizeInfo }`.

## Rate Limits

Set in `proxy.ts`: logged-in users **20 messages per minute**, guests **5 per minute**. If Redis is not set up the limit is skipped.

## Things to Know

- The bot prompt contains shop facts (phone numbers, fees, return rules). If these change, update `SYSTEM_PROMPT` in `app/api/chat/route.ts`.
- Order lookup by id uses the logged-in user's Supabase session, so RLS decides what can be read. For guests it depends on your RLS rules. Check them. See [known-issues.md](../07-reference/known-issues.md).
