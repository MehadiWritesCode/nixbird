"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_ITEMS = 20;
const MAX_QUANTITY_PER_ITEM = 10;
const MAX_NOTES_LENGTH = 500;
const MAX_BKASH_TRX_LENGTH = 20;
const BKASH_TRX_REGEX = /^[A-Z0-9]{8,20}$/i;
const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

// ─── Types ────────────────────────────────────────────────────────────────────

export type CartItemInput = {
  id: string;
  variantId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number; // client price — used only as fallback display, server re-prices
};

export type PlaceOrderInput = {
  addressId: string;
  paymentMethod: "cod" | "bkash";
  bkashTrxId?: string;
  notes?: string;
  items: CartItemInput[];
};

export type PlaceOrderResult =
  | { success: true; orderId: string }
  | { success: false; error: string };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isValidUUID(value: unknown): value is string {
  if (typeof value !== "string") return false;
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

// ─── Server Action ────────────────────────────────────────────────────────────

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const supabase = await createClient();

  // ── 1. Authenticate — never trust client-passed userId ──────────────────────
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      success: false,
      error: "You must be logged in to place an order.",
    };
  }

  // ── 2. Structural / type validation ─────────────────────────────────────────
  if (!isValidUUID(input.addressId)) {
    return { success: false, error: "Invalid delivery address." };
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    return { success: false, error: "Your cart is empty." };
  }

  if (input.items.length > MAX_ITEMS) {
    return {
      success: false,
      error: `Too many items in cart (max ${MAX_ITEMS}).`,
    };
  }

  if (!["cod", "bkash"].includes(input.paymentMethod)) {
    return { success: false, error: "Invalid payment method." };
  }

  // ── 3. Per-item structural validation ───────────────────────────────────────
  for (const item of input.items) {
    if (!isValidUUID(item.id) || !isValidUUID(item.variantId)) {
      return { success: false, error: "Malformed cart item." };
    }
    if (
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_QUANTITY_PER_ITEM
    ) {
      return {
        success: false,
        error: `Invalid quantity for "${item.name}". Max ${MAX_QUANTITY_PER_ITEM} per item.`,
      };
    }
  }

  // ── 4. bKash TRX validation ──────────────────────────────────────────────────
  const rawTrxId = sanitizeString(input.bkashTrxId, MAX_BKASH_TRX_LENGTH);

  if (input.paymentMethod === "bkash") {
    if (!rawTrxId) {
      return {
        success: false,
        error: "Please enter your bKash Transaction ID.",
      };
    }
    if (!BKASH_TRX_REGEX.test(rawTrxId)) {
      return {
        success: false,
        error:
          "Invalid bKash TRX ID. Must be 8–20 alphanumeric characters (e.g. 8N6XXXXXXX).",
      };
    }
  }

  // ── 5. Sanitize freetext fields ──────────────────────────────────────────────
  const sanitizedNotes = sanitizeString(input.notes, MAX_NOTES_LENGTH) || null;
  const sanitizedTrxId =
    input.paymentMethod === "bkash" ? rawTrxId.toUpperCase() : null;

  // ── 6. Verify address belongs to this user ───────────────────────────────────
  const { data: address, error: addrError } = await supabase
    .from("addresses")
    .select("id, district")
    .eq("id", input.addressId)
    .eq("user_id", user.id) // IDOR guard — critical
    .single();

  if (addrError || !address) {
    return { success: false, error: "Invalid delivery address." };
  }

  // ── 7. Server-side stock + price verification ────────────────────────────────
  // Prices live on `products`, not `product_variants` — join via product_id
  const variantIds = input.items.map((i) => i.variantId);

  const { data: variants, error: variantError } = await supabase
    .from("product_variants")
    .select("id, stock, product_id, products(price, discount_price)")
    .in("id", variantIds);

  if (variantError || !variants) {
    return {
      success: false,
      error: "Could not verify stock. Please try again.",
    };
  }

  // Detect duplicate variantIds in cart (tampering guard)
  const seenVariants = new Set<string>();
  for (const item of input.items) {
    if (seenVariants.has(item.variantId)) {
      return { success: false, error: "Duplicate items detected in cart." };
    }
    seenVariants.add(item.variantId);
  }

  for (const item of input.items) {
    const variant = variants.find((v) => v.id === item.variantId);

    if (!variant) {
      return {
        success: false,
        error: `"${item.name}" (${item.size}, ${item.color}) is no longer available.`,
      };
    }

    // Verify the variant actually belongs to the product the client claims
    if (variant.product_id !== item.id) {
      return {
        success: false,
        error: "Cart data mismatch. Please refresh and try again.",
      };
    }

    if (variant.stock < item.quantity) {
      return {
        success: false,
        error: `"${item.name}" (${item.size}, ${item.color}) — only ${variant.stock} left in stock.`,
      };
    }
  }

  // ── 8. Server-side price recalculation (client prices are ignored) ───────────
  const { calculateShipping } = await import("@/constants/shipping_fee");

  const lineItems = input.items.map((item) => {
    const variant = variants.find((v) => v.id === item.variantId)!;
    const productData = variant.products as {
      price: number;
      discount_price: number | null;
    } | null;

    // Always use server price — never trust client price
    const serverPrice = productData?.discount_price ?? productData?.price ?? 0;

    return {
      product_id: item.id,
      variant_id: item.variantId,
      product_name: sanitizeString(item.name, 200),
      product_image: sanitizeString(item.image, 500),
      size: sanitizeString(item.size, 50),
      color: sanitizeString(item.color, 50),
      quantity: item.quantity,
      price: serverPrice,
    };
  });

  const subtotal = lineItems.reduce(
    (sum, li) => sum + li.price * li.quantity,
    0,
  );
  const shipping = calculateShipping(address.district, subtotal);
  const totalPrice = subtotal + shipping;

  // ── 9. Atomic order creation via DB transaction ───────────────────────────────
  const { data: orderResult, error: txError } = await supabase.rpc(
    "create_order_atomic",
    {
      p_user_id: user.id,
      p_address_id: input.addressId,
      p_total_price: totalPrice,
      p_notes: sanitizedNotes as string,
      p_payment_method: input.paymentMethod,
      p_bkash_trx_id: sanitizedTrxId as string,
      p_items: lineItems,
    },
  );

  if (txError || !orderResult) {
    if (txError?.message?.includes("insufficient_stock")) {
      return {
        success: false,
        error:
          "One or more items ran out of stock just now. Please review your cart.",
      };
    }
    return {
      success: false,
      error: "Failed to place order. Please try again.",
    };
  }

  revalidatePath("/orders");

  return { success: true, orderId: orderResult as string };
}
