"use server";

/*
 * Nixbird - A modern, full-stack e-commerce platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { validateAddressForServer } from "@/lib/validator/address";

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_ITEMS = 20;
const MAX_QUANTITY_PER_ITEM = 10;
const MAX_NOTES_LENGTH = 500;
const MAX_BKASH_TRX_LENGTH = 20;
const BKASH_TRX_REGEX = /^[A-Z0-9]{8,20}$/i;

// ─── Types ────────────────────────────────────────────────────────────────────

export type CartItemInput = {
  id: string;
  variantId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number; // client price — ignored; server re-prices from DB
};

export type PlaceOrderInput = {
  addressId: string;
  paymentMethod: "cod" | "bkash";
  bkashTrxId?: string;
  notes?: string;
  items: CartItemInput[];
  couponId?: string; // optional — set when a coupon is applied
  discountAmount?: number; // optional — client-side hint; server re-validates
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

  // ── 1. Authenticate ──────────────────────────────────────────────────────────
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

  // ── 2. Structural validation ─────────────────────────────────────────────────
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

  // ── 3. Per-item validation ───────────────────────────────────────────────────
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
        error: "Invalid bKash TRX ID. Must be 8–20 alphanumeric characters.",
      };
    }
  }

  // ── 5. Sanitize freetext fields ──────────────────────────────────────────────
  const sanitizedNotes = sanitizeString(input.notes, MAX_NOTES_LENGTH) || null;
  const sanitizedTrxId =
    input.paymentMethod === "bkash" ? rawTrxId.toUpperCase() : null;

  // ── 6. Verify address belongs to this user (IDOR guard) ──────────────────────
  const { data: address, error: addrError } = await supabase
    .from("addresses")
    .select("id, district")
    .eq("id", input.addressId)
    .eq("user_id", user.id)
    .single();

  if (addrError || !address) {
    return { success: false, error: "Invalid delivery address." };
  }

  // ── 7. Server-side stock + price verification ────────────────────────────────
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

  // Duplicate variantId detection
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

    // Variant ↔ product mismatch guard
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

  // ── 8. Server-side price recalculation (client prices ignored) ───────────────
  const { calculateShipping } = await import("@/constants/shipping_fee");

  const lineItems = input.items.map((item) => {
    const variant = variants.find((v) => v.id === item.variantId)!;
    const productData = variant.products as {
      price: number;
      discount_price: number | null;
    } | null;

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

  // ── 9. Server-side coupon re-validation ──────────────────────────────────────
  let serverDiscount = 0;
  let validatedCouponId: string | null = null;

  if (input.couponId && isValidUUID(input.couponId)) {
    // Fetch coupon from DB to get its code for re-validation
    const { data: couponRow } = await supabase
      .from("coupons")
      .select("code")
      .eq("id", input.couponId)
      .single();

    if (couponRow?.code) {
      // Re-run validate_coupon RPC on the server with the true subtotal
      const { data: couponCheck } = await supabase.rpc("validate_coupon", {
        p_coupon_code: couponRow.code,
        p_user_id: user.id,
        p_order_total: subtotal,
      });

      const result = couponCheck as {
        valid: boolean;
        discount_amount?: number;
        coupon_id?: string;
      } | null;

      if (result?.valid && result.coupon_id === input.couponId) {
        serverDiscount = result.discount_amount ?? 0;
        validatedCouponId = input.couponId;
      }
      // If coupon fails server re-validation, we silently ignore it
      // (order still goes through, just without discount)
    }
  }

  const totalPrice = Math.max(0, subtotal + shipping - serverDiscount);

  // ── 10. Atomic order creation ─────────────────────────────────────────────────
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

  // ── 11. Record coupon usage if applicable ─────────────────────────────────────
  if (validatedCouponId && serverDiscount > 0) {
    await supabase.from("coupon_usages").insert({
      coupon_id: validatedCouponId,
      user_id: user.id,
      order_id: orderResult as string,
      discount_applied: serverDiscount,
    });
  }

  revalidatePath("/orders");
  return { success: true, orderId: orderResult as string };
}
