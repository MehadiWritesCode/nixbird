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
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  turnstileToken: z.string().min(1, { message: "Security token is required." }),
  callbackUrl: z.string().optional(),
});

const SAFE_CALLBACK = /^\/[a-zA-Z0-9\-_/?=&#]*$/;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);

  if (!body) {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const { email, turnstileToken, callbackUrl } = parsed.data;

  // ── Disposable email check ──────────────────────────────────────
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

  // ── callbackUrl sanitization ────────────────────────────────────
  const safeCallback =
    callbackUrl && SAFE_CALLBACK.test(callbackUrl)
      ? callbackUrl
      : "/account/profile";

  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?callbackUrl=${encodeURIComponent(safeCallback)}`;

  // ── Send magic link ─────────────────────────────────────────────
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: redirectTo,
      shouldCreateUser: true,
      captchaToken: turnstileToken,
    },
  });

  if (error) {
    console.error("[magic-link] Supabase error:", error.message);
    return NextResponse.json(
      { error: "Failed to send magic link. Please try again." },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true });
}
