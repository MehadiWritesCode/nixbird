import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { ROLES } from '@/constants/roles'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const code       = searchParams.get('code')
  const token_hash = searchParams.get('token_hash')
  const type       = searchParams.get('type') as 'magiclink' | 'email' | null
  const next       = searchParams.get('next') // may be null

  const supabase = await createClient()

  // ── 1. Exchange code (Google OAuth) ─────────────────────────────────
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      console.error('[auth/callback] OAuth code exchange failed:', error.message)
      return NextResponse.redirect(`${origin}/login?error=oauth`)
    }
  }

  // ── 2. Verify OTP / magic link ───────────────────────────────────────
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash, type })
    if (error) {
      console.error('[auth/callback] OTP verification failed:', error.message)
      return NextResponse.redirect(`${origin}/login?error=otp`)
    }
  }

  // ── 3. Get the authenticated user ────────────────────────────────────
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    console.error('[auth/callback] Could not get user after auth:', userError?.message)
    return NextResponse.redirect(`${origin}/login?error=session`)
  }

  // ── 4. Determine redirect based on role ──────────────────────────────
  let destination: string

  if (next) {
    // Explicit next param takes priority (but skip for /login or /signup)
    const isAuthRoute = next === '/login' || next === '/signup'
    destination = isAuthRoute ? '/account/profile' : next
  } else {
    // Role-based fallback
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (profile?.role === ROLES.ADMIN) {
      destination = '/admin'
    } else {
      destination = '/account/profile'
    }
  }

  // ── 5. Redirect with ?auth=success so middleware knows not to loop ───
  return NextResponse.redirect(`${origin}${destination}?auth=success`)
}
