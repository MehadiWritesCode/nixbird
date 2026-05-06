import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { ROLES } from './constants/roles'

/**
 * Next.js middleware
 *
 * Responsibilities:
 *  1. Refresh Supabase auth session cookies on every request
 *  2. Protect /admin — must be authenticated + have ADMIN role
 *  3. Protect /account — must be authenticated
 *  4. Redirect /account (root) → /account/profile
 *  5. Redirect authenticated users away from /login and /signup
 *     unless they just completed auth (?auth=success)
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Always call getUser() — never getSession() in middleware.
  // getUser() validates the token server-side; getSession() only reads cookies.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname, searchParams } = request.nextUrl

  // ─────────────────────────────────────────────────────────────────────
  // ADMIN ROUTE PROTECTION
  // ─────────────────────────────────────────────────────────────────────
  if (pathname.startsWith('/admin')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (profile?.role !== ROLES.ADMIN) {
      const url = request.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // ACCOUNT ROUTE PROTECTION
  // ─────────────────────────────────────────────────────────────────────
  if (pathname.startsWith('/account')) {
    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    // /account (root) → /account/profile
    if (pathname === '/account') {
      const url = request.nextUrl.clone()
      url.pathname = '/account/profile'
      return NextResponse.redirect(url)
    }
  }

  // ─────────────────────────────────────────────────────────────────────
  // AUTH ROUTE REDIRECT (already logged in)
  // ─────────────────────────────────────────────────────────────────────
  const isAuthPage = pathname === '/login' || pathname === '/signup'
  // ?auth=success means the user JUST finished logging in via callback
  // Don't redirect in that case — let the page render briefly, then
  // the callback already redirected them to the right place.
  const justAuthenticated = searchParams.get('auth') === 'success'

  if (isAuthPage && user && !justAuthenticated) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/account',
    '/account/:path*',
    '/login',
  ],
}
