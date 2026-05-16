"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type CartItemInput = {
  id: string;
  variantId: string;
  name: string;
  image: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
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

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const supabase = await createClient();

  // ── 1. Authenticate — never trust client-passed userId ──────────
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

  // ── 2. Basic input validation ────────────────────────────────────
  if (!input.addressId) {
    return { success: false, error: "Please select a delivery address." };
  }
  if (!input.items || input.items.length === 0) {
    return { success: false, error: "Your cart is empty." };
  }
  if (input.paymentMethod === "bkash" && !input.bkashTrxId?.trim()) {
    return { success: false, error: "Please enter your bKash Transaction ID." };
  }

  // ── 3. Verify address belongs to this user ───────────────────────
  const { data: address, error: addrError } = await supabase
    .from("addresses")
    .select("id, district")
    .eq("id", input.addressId)
    .eq("user_id", user.id)
    .single();

  if (addrError || !address) {
    return { success: false, error: "Invalid delivery address." };
  }

  // ── 4. Server-side stock + price verification ────────────────────
  // price is on `products`, not `product_variants` — join via product_id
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

  for (const item of input.items) {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant) {
      return {
        success: false,
        error: `Item "${item.name}" (${item.size}, ${item.color}) is no longer available.`,
      };
    }
    if (variant.stock < item.quantity) {
      return {
        success: false,
        error: `"${item.name}" (${item.size}, ${item.color}) — only ${variant.stock} left in stock.`,
      };
    }
  }

  // ── 5. Server-side price recalculation ───────────────────────────
  // Use discount_price if available, otherwise regular price
  const { calculateShipping } = await import("@/constants/shipping_fee");

  const subtotal = input.items.reduce((sum, item) => {
    const variant = variants.find((v) => v.id === item.variantId);
    const productData = variant?.products as {
      price: number;
      discount_price: number | null;
    } | null;
    const serverPrice =
      productData?.discount_price ?? productData?.price ?? item.price;
    return sum + serverPrice * item.quantity;
  }, 0);

  const shipping = calculateShipping(address.district, subtotal);
  const totalPrice = subtotal + shipping;

  // ── 6. Atomic order creation via DB transaction ──────────────────
  const { data: orderResult, error: txError } = await supabase.rpc(
    "create_order_atomic",
    {
      p_user_id: user.id,
      p_address_id: input.addressId,
      p_total_price: totalPrice,
      p_notes: (input.notes?.trim() || null) as string, // type cast: schema expects string
      p_payment_method: input.paymentMethod,
      p_bkash_trx_id: (input.bkashTrxId?.trim() || null) as string, // type cast: schema expects string
      p_items: input.items.map((item) => {
        const variant = variants.find((v) => v.id === item.variantId);
        const productData = variant?.products as {
          price: number;
          discount_price: number | null;
        } | null;
        const serverPrice =
          productData?.discount_price ?? productData?.price ?? item.price;
        return {
          product_id: item.id,
          variant_id: item.variantId,
          product_name: item.name,
          product_image: item.image,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          price: serverPrice,
        };
      }),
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
