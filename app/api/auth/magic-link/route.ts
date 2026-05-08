// app/api/auth/magic-link/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { email, turnstileToken, callbackUrl } = await req.json()

  // ── Turnstile verify (server-side) ──
  const turnstileRes = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        remoteip: req.headers.get('x-forwarded-for') ?? undefined,
      }),
    }
  )
  const turnstileData = await turnstileRes.json()
  if (!turnstileData.success) {
    return NextResponse.json(
      { error: 'CAPTCHA verification failed.' },
      { status: 400 }
    )
  }

  // ── Disposable email check (server-side) ──
  try {
    const checkRes = await fetch(
      `https://api.mailcheck.ai/email/${encodeURIComponent(email)}`
    )
    if (checkRes.ok) {
      const checkData = await checkRes.json()
      if (checkData.disposable) {
        return NextResponse.json(
          { error: 'Disposable email addresses are not allowed.' },
          { status: 400 }
        )
      }
    }
  } catch {
    // mailcheck down হলে block করবো না
  }

  // ── Magic link send ──
  const supabase = await createClient()
  const safe = callbackUrl?.startsWith('/') && !callbackUrl.startsWith('//')
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback?callbackUrl=${encodeURIComponent(safe ? callbackUrl : '/account/profile')}`

  const { error } = await supabase.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { redirectTo },
  })

  // admin key নেই? তাহলে এটা ব্যবহার করুন:
  // const { error } = await supabase.auth.signInWithOtp({
  //   email,
  //   options: { shouldCreateUser: true, emailRedirectTo: redirectTo },
  // })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ ok: true })
}
