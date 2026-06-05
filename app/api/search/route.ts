import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

  return NextResponse.json({ products: data ?? [] });
}
