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
