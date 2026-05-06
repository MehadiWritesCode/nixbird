import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { ROLES } from './constants/roles'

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

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // -------------------------
  // ADMIN ROUTE PROTECTION
  // -------------------------
  if (pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle()

    if (profile?.role !== ROLES.ADMIN) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  // -------------------------
  // ACCOUNT ROUTE PROTECTION
  // -------------------------
  if (pathname.startsWith('/account')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    // ✅ /account এ আসলে /account/profile এ পাঠাও
    if (pathname === '/account') {
      return NextResponse.redirect(new URL('/account/profile', request.url))
    }
  }

  // -------------------------
  // AUTH ROUTES REDIRECT
  // -------------------------
  const isAuthPage =
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup')

  const justLoggedIn =
    request.nextUrl.searchParams.get('auth') === 'success'

  if (isAuthPage && user && !justLoggedIn) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/admin/:path*', '/account/:path*', '/account', '/login', '/signup'], // ✅ /account যোগ
}
