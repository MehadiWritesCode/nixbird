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
import { requireAdmin } from "@/lib/validator/auth/adminAuth";
import { revalidatePath } from "next/cache";

export type VariantInput = {
  size: string;
  color: string;
  color_hex: string | null; //
  stock: number;
  image_url: string | null;
};

// gender is NOT in ProductPayload — it lives on the category, not the product
export type ProductPayload = {
  name: string;
  slug: string;
  description: string | null;
  price: number;
  discount_price: number | null;
  category_id: string;
  is_active: boolean;
  is_featured: boolean;
  images: string[];
};

const SLUG_REGEX = /^[a-z0-9-]+$/;

function validatePayload(
  payload: ProductPayload,
  variants: VariantInput[],
): string | null {
  if (!payload.name.trim()) return "Name is required";

  if (!payload.price || payload.price <= 0)
    return "Price must be a positive number";

  if (payload.discount_price !== null) {
    if (payload.discount_price <= 0)
      return "Discount price must be a positive number";
    if (payload.discount_price >= payload.price)
      return "Discount price must be less than the regular price";
  }

  if (!payload.slug || payload.slug.length < 3)
    return "Slug must be at least 3 characters";
  if (!SLUG_REGEX.test(payload.slug))
    return "Slug may only contain lowercase letters, numbers, and hyphens";

  if (!payload.category_id) return "Category is required";

  if (!payload.images || payload.images.length === 0)
    return "At least one image is required";

  if (variants.length === 0)
    return "At least one size/color variant is required";

  if (variants.some((v) => !v.color.trim()))
    return "All variants must have a color";

  if (variants.some((v) => !Number.isInteger(v.stock) || v.stock < 0))
    return "All variant stock values must be non-negative whole numbers";

  return null;
}

function revalidateShop() {
  revalidatePath("/");
  revalidatePath("/[department]/[gender]", "page");
  revalidatePath("/[department]/[gender]/[category]", "page");
  revalidatePath("/[department]/[gender]/[category]/[slug]", "page");
  revalidatePath("/admin/products");
}

export async function createProduct(
  payload: ProductPayload,
  variants: VariantInput[],
): Promise<{ error: string | null }> {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: "Unauthorized" };

  const validationError = validatePayload(payload, variants);
  if (validationError) return { error: validationError };

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("products")
    .select("id")
    .eq("slug", payload.slug)
    .maybeSingle();
  if (existing) return { error: "This slug is already taken" };

  const { data: cat } = await supabase
    .from("categories")
    .select("id")
    .eq("id", payload.category_id)
    .eq("is_active", true)
    .maybeSingle();
  if (!cat) return { error: "Invalid or inactive category" };

  const { data: product, error: insertError } = await supabase
    .from("products")
    .insert(payload)
    .select("id")
    .single();

  if (insertError) return { error: insertError.message };

  const { error: variantError } = await supabase
    .from("product_variants")
    .insert(
      variants.map((v) => ({
        product_id: product.id,
        size: v.size,
        color: v.color.trim(),
        color_hex: v.color_hex || null, //
        stock: v.stock,
        image_url: v.image_url || null,
      })),
    );

  if (variantError) {
    // Rollback product if variants fail
    await supabase.from("products").delete().eq("id", product.id);
    return { error: variantError.message };
  }

  revalidateShop();
  return { error: null };
}

export async function updateProductWithVariants(
  id: string,
  payload: ProductPayload,
  variants: VariantInput[],
): Promise<{ error: string | null }> {
  const auth = await requireAdmin();
  if (!auth.authorized) return { error: "Unauthorized" };

  if (!id) return { error: "Product ID is required" };

  const validationError = validatePayload(payload, variants);
  if (validationError) return { error: validationError };

  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("products")
    .select("id")
    .eq("slug", payload.slug)
    .neq("id", id)
    .maybeSingle();
  if (existing) return { error: "This slug is already taken" };

  const { data: cat } = await supabase
    .from("categories")
    .select("id")
    .eq("id", payload.category_id)
    .eq("is_active", true)
    .maybeSingle();
  if (!cat) return { error: "Invalid or inactive category" };

  const { error: updateError } = await supabase
    .from("products")
    .update(payload)
    .eq("id", id);

  if (updateError) return { error: updateError.message };

  await supabase.from("product_variants").delete().eq("product_id", id);

  const { error: variantError } = await supabase
    .from("product_variants")
    .insert(
      variants.map((v) => ({
        product_id: id,
        size: v.size,
        color: v.color.trim(),
        color_hex: v.color_hex || null, //
        stock: v.stock,
        image_url: v.image_url || null,
      })),
    );

  if (variantError) return { error: variantError.message };

  revalidateShop();
  return { error: null };
}
