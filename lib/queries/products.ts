import { createClient } from "@/lib/supabase/server";
import { createStaticClient } from "../supabase/static";
import { Tables } from "@/types/database.types";

export type ProductVariant = {
  id: string;
  size: string;
  color: string;
  stock: number;
  image_url: string | null;
};

export type Product = Tables<"products"> & {
  categories: Pick<Tables<"categories">, "name" | "slug"> | null;
  product_variants?: ProductVariant[];
};

const VARIANT_SELECT = `product_variants(id, size, color, stock, image_url)`;

// ─── Helper ───────────────────────────────────────────────────────────────────

/** Escape PostgreSQL ILIKE special characters to prevent wildcard abuse */
function escapeLike(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

/** Clamp a number between min and max */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const MAX_PAGE = 1_000;
const MAX_SIMILAR_LIMIT = 50;

// ─── Homepage — New Arrivals ──────────────────────────────────────────────────

export async function getNewArrivals(limit: number = 8): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, gender, categories(name, slug), ${VARIANT_SELECT}`,
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(clamp(limit, 1, 50));

  if (error) return [];
  return data as Product[];
}

// ─── /men — Gender products with pagination ───────────────────────────────────

export async function getProductsByGender(
  gender: string,
  page: number = 1,
  limit: number = 20,
): Promise<{ products: Product[]; count: number }> {
  const supabase = await createClient();
  const safePage = clamp(page, 1, MAX_PAGE);
  const from = (safePage - 1) * limit;

  const { data, error, count } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, gender, categories(name, slug), ${VARIANT_SELECT}`,
      { count: "exact" },
    )
    .eq("gender", gender)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (error) return { products: [], count: 0 };
  return { products: data as Product[], count: count ?? 0 };
}

// ─── /men/t-shirts — Category products with pagination ───────────────────────

export async function getProductsByCategory(
  gender: string,
  categorySlug: string,
  page: number = 1,
  limit: number = 20,
): Promise<{ products: Product[]; count: number }> {
  const supabase = await createClient();
  const safePage = clamp(page, 1, MAX_PAGE);
  const from = (safePage - 1) * limit;

  const { data, error, count } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, gender, categories!inner(name, slug), ${VARIANT_SELECT}`,
      { count: "exact" },
    )
    .eq("gender", gender)
    .eq("is_active", true)
    .eq("categories.slug", categorySlug)
    .order("created_at", { ascending: false })
    .range(from, from + limit - 1);

  if (error) return { products: [], count: 0 };
  return { products: data as Product[], count: count ?? 0 };
}

// ─── /men/t-shirts/[slug] — Single product (variants সহ) ─────────────────────

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, description, price, discount_price, images, gender, categories(name, slug), ${VARIANT_SELECT}`,
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error) return null;
  return data as Product;
}

// ─── Search ───────────────────────────────────────────────────────────────────

export async function searchProducts(query: string): Promise<Product[]> {
  const supabase = await createClient();
  const trimmed = query.trim();

  // Short query — use ILIKE with escaped wildcards
  if (trimmed.length < 3) {
    const safe = escapeLike(trimmed);
    const { data, error } = await supabase
      .from("products")
      .select(
        `id, name, slug, price, discount_price, images, gender, categories(name, slug), ${VARIANT_SELECT}`,
      )
      .eq("is_active", true)
      .ilike("name", `%${safe}%`)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("[searchProducts] ilike error:", error.message);
      return [];
    }
    return (data as Product[]) ?? [];
  }

  // Full-text search
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, gender, categories(name, slug), ${VARIANT_SELECT}`,
    )
    .eq("is_active", true)
    .textSearch("search_vector", trimmed, {
      type: "websearch",
      config: "english",
    })
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("[searchProducts] textSearch error:", error.message);
    return [];
  }
  return (data as Product[]) ?? [];
}

// ─── Featured Products ────────────────────────────────────────────────────────

export async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, gender, categories(name, slug), ${VARIANT_SELECT}`,
    )
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(8);

  if (error) return [];
  return data as Product[];
}

// ─── generateStaticParams ─────────────────────────────────────────────────────

type StaticProduct = {
  slug: string;
  gender: string;
  categories: { name: string; slug: string } | null;
};

export async function getAllProducts(): Promise<StaticProduct[]> {
  const supabase = createStaticClient();
  const { data, error } = await supabase
    .from("products")
    .select(`slug, gender, categories(name, slug)`)
    .eq("is_active", true);

  if (error) return [];
  return data as unknown as StaticProduct[];
}

// ─── Similar Products ─────────────────────────────────────────────────────────

export async function getSimilarProducts(
  categorySlug: string,
  gender: string,
  excludeProductId: string,
  limit: number = 12,
): Promise<Product[]> {
  const supabase = await createClient();
  const safeLimit = clamp(limit, 1, MAX_SIMILAR_LIMIT);

  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, slug, price, discount_price, images, gender, categories!inner(name, slug), ${VARIANT_SELECT}`,
    )
    .eq("gender", gender)
    .eq("is_active", true)
    .eq("categories.slug", categorySlug)
    .neq("id", excludeProductId)
    .order("created_at", { ascending: false })
    .limit(safeLimit);

  if (error) return [];
  return data as Product[];
}
