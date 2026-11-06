# Info Pages

Static pages in `app/(info)/`. They have no database logic.

| URL | Content |
| --- | --- |
| `/about` | Brand story |
| `/contact` | Contact details and a form. The form does not save anything. It opens the visitor's email app with a ready message (`mailto:`). |
| `/faq` | Frequently asked questions |
| `/shipping-info` | Delivery fees and times |
| `/returns` | Return and exchange rules |
| `/size-guide` | Size tables |
| `/track-order` | Demo screen only (see [orders.md](../04-buying/orders.md)) |
| `/privacy-policy` | Privacy policy |
| `/terms-of-service` | Terms of service |

## Keep in Sync

Shop rules appear in several places. If you change one, update the others:

| Rule | Places |
| --- | --- |
| Shipping fee and free-shipping amount | `constants/shipping_fee.ts`, `/shipping-info`, `/faq`, chat bot prompt |
| Return rules | `/returns`, `/faq`, chat bot prompt |
| Contact numbers and email | `NEXT_PUBLIC_WHATSAPP_NUMBER`, chat bot prompt, and **hard-coded** values in `app/(info)/contact/page.tsx` and `components/ui/shared/ChatWidget.tsx` |
| Size tables | `constants/sizeguide.ts`, `/size-guide`, chat bot size chart |
