"use server";

import { createClient } from "@/lib/supabase/server";
import type { SearchProduct, FullProduct } from "./types";
import { getTotalStock } from "./helpers";

export async function enrichProduct(p: SearchProduct): Promise<FullProduct> {
  const supabase = await createClient();

  const { data } = await supabase
    .from("product_variants")
    .select("id, size, color, color_hex, stock")
    .eq("product_id", p.id);

  const enriched: SearchProduct = {
    ...p,
    product_variants: data ?? p.product_variants,
  };

  return { ...enriched, total_stock: getTotalStock(enriched) };
}
