"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/utils/auth-validation/adminAuth";
import { revalidatePath } from "next/cache";

export type VariantInput = {
  size: string;
  color: string;
  stock: number;
  image_url: string | null;
};

export type ProductPayload = {
  name: string;
  slug: string;
  description: string | null;
  price: number;
  discount_price: number | null;
  gender: string;
  category_id: string;
  is_active: boolean;
  is_featured: boolean;
  images: string[];
};

const SLUG_REGEX = /^[a-z0-9-]+$/;
const VALID_GENDERS = ["men", "women"] as const;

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

  if (!VALID_GENDERS.includes(payload.gender as (typeof VALID_GENDERS)[number]))
    return "Invalid gender value";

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
  revalidatePath("/[gender]", "page");
  revalidatePath("/[gender]/[category]", "page");
  revalidatePath("/[gender]/[category]/[slug]", "page");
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
        stock: v.stock,
        image_url: v.image_url || null,
      })),
    );

  if (variantError) {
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
        stock: v.stock,
        image_url: v.image_url || null,
      })),
    );

  if (variantError) return { error: variantError.message };

  revalidateShop();
  return { error: null };
}
