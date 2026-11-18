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
