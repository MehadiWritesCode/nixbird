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
import { createStaticClient } from "../supabase/static";
import { Tables } from "@/types/database.types";
import { Gender } from "./categories";

export type ProductVariant = {
  id: string;
  size: string;
  color: string;
  color_hex: string | null;
  stock: number;
  image_url: string | null;
};

export type Product = Tables<"products"> & {
  categories:
    | (Pick<Tables<"categories">, "name" | "slug" | "gender"> & {
        departments: Pick<Tables<"departments">, "slug" | "name"> | null;
      })
    | null;
  product_variants?: ProductVariant[];
};

// Select strings — keep in sync with Product type above

const CATEGORY_SELECT = `categories(name, slug, gender, departments(slug, name))`;
const CATEGORY_INNER_SELECT = `categories!inner(name, slug, gender, departments!inner(slug, name))`;
const VARIANT_SELECT = `product_variants(id, size, color, color_hex, stock, image_url)`;

function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const MAX_PAGE = 1_000;
const MAX_SIMILAR_LIMIT = 50;

// ─── New Arrivals ─────────────────────────────────────────────────────────────

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, ${CATEGORY_SELECT}, ${VARIANT_SELECT}`,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(clamp(limit, 1, 50));

  if (error) return [];
  return data as unknown as Product[];
}

// ─── /clothing/men ────────────────────────────────────────────────────────────

export async function getProductsByDepartmentAndGender(
  departmentSlug: string,
  gender: Gender,
  page = 1,
  limit = 20,
): Promise<{ products: Product[]; count: number }> {
  const supabase = await createClient();
  const safePage = clamp(page, 1, MAX_PAGE);
  const from = (safePage - 1) * limit;

  const { data, error, count } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, ${CATEGORY_INNER_SELECT}, ${VARIANT_SELECT}`,
      { count: "exact" },
    )
    .eq("categories.gender", gender)
    .eq("categories.departments.slug", departmentSlug)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (error) return { products: [], count: 0 };
  return { products: data as unknown as Product[], count: count ?? 0 };
}

// ─── /clothing/men/t-shirt ────────────────────────────────────────────────────

export async function getProductsByCategory(
  departmentSlug: string,
  gender: Gender,
  categorySlug: string,
  page = 1,
  limit = 20,
): Promise<{ products: Product[]; count: number }> {
  const supabase = await createClient();
  const safePage = clamp(page, 1, MAX_PAGE);
  const from = (safePage - 1) * limit;

  const { data, error, count } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, ${CATEGORY_INNER_SELECT}, ${VARIANT_SELECT}`,
      { count: "exact" },
    )
    .eq("categories.slug", categorySlug)
    .eq("categories.gender", gender)
    .eq("categories.departments.slug", departmentSlug)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (error) return { products: [], count: 0 };
  return { products: data as unknown as Product[], count: count ?? 0 };
}

// ─── Single product ───────────────────────────────────────────────────────────

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, description, price, discount_price, images, ${CATEGORY_SELECT}, ${VARIANT_SELECT}`,
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) return null;
  return data as unknown as Product;
}

// ─── Search ───────────────────────────────────────────────────────────────────

export async function searchProducts(query: string): Promise<Product[]> {
  const supabase = await createClient();
  const trimmed = query.trim();

  if (!trimmed) return [];

  // 1-2 chars: simple ilike
  if (trimmed.length < 3) {
    const safe = escapeLike(trimmed);
    const { data, error } = await supabase
      .from("products")
      .select(
        `id, name, slug, price, discount_price, images, ${CATEGORY_SELECT}, ${VARIANT_SELECT}`,
      )
      .eq("is_active", true)
      .ilike("name", `%${safe}%`)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("[searchProducts] ilike error:", error.message);
      return [];
    }
    return (data as unknown as Product[]) ?? [];
  }

  // 3+ chars: smart search
  const { data, error } = await supabase.rpc("search_products_smart", {
    search_query: trimmed,
    result_limit: 20,
  });

  if (error) {
    console.error("[searchProducts] smart search error:", error.message);
    return [];
  }

  const mapped = (data ?? []).map((row) => ({
    ...row,
    categories: row.categories ?? null,
    product_variants: row.product_variants ?? [],
  }));

  return mapped as unknown as Product[];
}

// ─── Featured ─────────────────────────────────────────────────────────────────

export async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, ${CATEGORY_SELECT}, ${VARIANT_SELECT}`,
    )
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) return [];
  return data as unknown as Product[];
}

// ─── Static params ────────────────────────────────────────────────────────────

type StaticProduct = {
  slug: string;
  updated_at: string;
  created_at: string;
  categories: {
    slug: string;
    gender: string;
    departments: { slug: string } | null;
  } | null;
};

export async function getAllProducts(): Promise<StaticProduct[]> {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `slug, updated_at, created_at, categories(slug, gender, departments(slug))`,
    )
    .eq("is_active", true);

  if (error) return [];
  return data as unknown as StaticProduct[];
}

// ─── Similar products ─────────────────────────────────────────────────────────

export async function getSimilarProducts(
  categorySlug: string,
  gender: Gender,
  excludeProductId: string,
  limit = 12,
): Promise<Product[]> {
  const supabase = await createClient();
  const safeLimit = clamp(limit, 1, MAX_SIMILAR_LIMIT);

  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, categories!inner(name, slug, gender, departments(slug)), ${VARIANT_SELECT}`,
    )
    .eq("categories.slug", categorySlug)
    .filter("categories.gender", "eq", gender)
    .eq("is_active", true)
    .neq("id", excludeProductId)
    .order("created_at", { ascending: false })
    .limit(safeLimit);

  if (error) return [];
  return data as unknown as Product[];
}

export async function getAllProductsPaginated(
  page = 1,
  limit = 20,
): Promise<{ products: Product[]; count: number }> {
  const supabase = await createClient();
  const safePage = clamp(page, 1, MAX_PAGE);
  const from = (safePage - 1) * limit;

  const { data, error, count } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, ${CATEGORY_SELECT}, ${VARIANT_SELECT}`,
      { count: "exact" },
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (error) return { products: [], count: 0 };
  return { products: data as unknown as Product[], count: count ?? 0 };
}
