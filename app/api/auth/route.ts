import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("[api/auth] exchangeCodeForSession error:", error.message);
      return NextResponse.redirect(`${origin}/auth?error=invalid_link`);
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
