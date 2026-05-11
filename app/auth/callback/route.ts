import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const callbackUrl = searchParams.get("callbackUrl") ?? "/account/profile";

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${origin}/login`);
    }
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/login`);
  }

  // ── open redirect validate ──
  const isSafe = callbackUrl.startsWith("/") && !callbackUrl.startsWith("//");
  const redirectTo = isSafe ? callbackUrl : "/account/profile";

  return NextResponse.redirect(`${origin}${redirectTo}`);
}
