// app/api/auth/magic-link/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  const { email, turnstileToken, callbackUrl } = await req.json();

  // ── Basic validation ──
  if (!email || !turnstileToken) {
    return NextResponse.json(
      { error: "Email and security token are required." },
      { status: 400 },
    );
  }

  // ── Turnstile verify (server-side) ──
  const turnstileRes = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        remoteip: req.headers.get("x-forwarded-for") ?? undefined,
      }),
    },
  );
  const turnstileData = await turnstileRes.json();
  if (!turnstileData.success) {
    return NextResponse.json(
      { error: "CAPTCHA verification failed." },
      { status: 400 },
    );
  }

  // ── Disposable email check (server-side) ──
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

  // ── Magic link send ──

  const supabaseAdmin = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );

  const safe = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//");
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?callbackUrl=${encodeURIComponent(
    safe ? callbackUrl : "/account/profile",
  )}`;

  const { error } = await supabaseAdmin.auth.admin.generateLink({
    type: "magiclink",
    email,
    options: { redirectTo },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
