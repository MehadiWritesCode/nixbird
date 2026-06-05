"use server";

import { createClient } from "@/lib/supabase/server";
import type { OutfitProduct } from "./types";

export async function searchOutfitProducts(
  query: string,
): Promise<OutfitProduct[]> {
  if (!query.trim()) return [];

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("search_products_smart", {
    search_query: query.trim(),
    result_limit: 24,
  });

  if (error) {
    console.error("[outfit-builder] search error:", error.message);
    return [];
  }

  return (data ?? []).map((row) => {
    // categories comes back as Json from the RPC — safely extract it
    const cat = row.categories as {
      id?: string;
      name?: string;
      slug?: string;
    } | null;

    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      price: row.price,
      discount_price: row.discount_price ?? null,
      images: row.images ?? null,
      categories:
        cat && cat.id && cat.name && cat.slug
          ? { id: cat.id, name: cat.name, slug: cat.slug }
          : null,
    } satisfies OutfitProduct;
  });
}
