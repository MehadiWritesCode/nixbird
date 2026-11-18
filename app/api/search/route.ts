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

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type SearchResult = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discount_price: number | null;
  images: string[] | null;
  categories: { id: string; name: string; slug: string } | null;
  product_variants:
    | {
        id: string;
        size: string;
        color: string;
        color_hex: string | null;
        stock: number;
      }[]
    | null;
};

type ProductDetail = {
  id: string;
  description: string | null;
  is_featured: boolean | null;
};

type SoldCount = {
  product_id: string;
  total_sold: number;
};

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ products: [] });
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("search_products_smart", {
    search_query: q,
    result_limit: 8,
  });

  if (error) {
    console.error("[search] Supabase error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const ids = (data as SearchResult[]).map((p) => p.id);

  // description + is_featured এবং sold count — parallel fetch
  const [detailRes, soldRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, description, is_featured")
      .in("id", ids),
    supabase
      .from("order_items")
      .select("product_id, quantity")
      .in("product_id", ids),
  ]);

  if (detailRes.error) {
    console.error("[search] Detail fetch error:", detailRes.error.message);
    return NextResponse.json({ products: data });
  }

  // detail map
  const detailMap = Object.fromEntries(
    ((detailRes.data as ProductDetail[]) ?? []).map((d) => [d.id, d]),
  );

  // sold count — quantity sum per product_id
  const soldMap: Record<string, number> = {};
  for (const row of soldRes.data ?? []) {
    const r = row as { product_id: string; quantity: number };
    soldMap[r.product_id] = (soldMap[r.product_id] ?? 0) + r.quantity;
  }

  const enriched = (data as SearchResult[]).map((p) => ({
    ...p,
    description: detailMap[p.id]?.description ?? null,
    is_featured: detailMap[p.id]?.is_featured ?? null,
    sold_count: soldMap[p.id] ?? 0,
  }));

  return NextResponse.json({ products: enriched });
}
