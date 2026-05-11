// app/api/auth/magic-link/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const { email, turnstileToken, callbackUrl } = await req.json();

  // ── Basic validation ──
  if (!email || !turnstileToken) {
    return NextResponse.json(
      { error: "Email and security token are required." },
      { status: 400 },
    );
  }

  // ── Disposable email check ──
  try {
    const checkRes = await fetch(
      `https://api.mailcheck.ai/email/${encodeURIComponent(email)}`,
    );
    if (checkRes.ok) {
      const checkData = await checkRes.json();
      if (checkData.disposable) {
        return NextResponse.json(
          { error: "Disposable email addresses are not allowed." },
          { status: 400 },
        );
      }
    }
  } catch {}

  const supabase = await createClient();

  const safe = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//");
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?callbackUrl=${encodeURIComponent(
    safe ? callbackUrl : "/account/profile",
  )}`;

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo,
      shouldCreateUser: true,
      captchaToken: turnstileToken,
    },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
