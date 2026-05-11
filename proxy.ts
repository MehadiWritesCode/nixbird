import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { ROLES } from "./constants";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "10 s"),
});

// Routes that are subject to rate limiting
const RATE_LIMITED_PATHS = ["/api/auth", "/auth/callback", "/api/invoice"];

// Requires authentication — redirects to /auth if not logged in
const PROTECTED_ROUTES = ["/account", "/shop/checkout", "/shop/wishlist"];

// Requires admin role — redirects to home if not admin
const ADMIN_ROUTES = ["/admin"];

// Redirects to /account/profile if already logged in
const AUTH_ROUTES = ["/auth"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Apply rate limiting to sensitive paths
  const shouldLimit = RATE_LIMITED_PATHS.some((path) =>
    pathname.startsWith(path),
  );

  if (shouldLimit) {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
      request.headers.get("x-real-ip") ??
      "127.0.0.1";

    const { success, limit, remaining, reset } = await ratelimit.limit(
      `${ip}:${pathname}`,
    );

    if (!success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": String(limit),
            "X-RateLimit-Remaining": String(remaining),
            "X-RateLimit-Reset": String(reset),
            "Retry-After": String(Math.ceil((reset - Date.now()) / 1000)),
          },
        },
      );
    }
  }

  // Create response early so Supabase can refresh the session cookie
  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookies) => {
          cookies.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // getUser() validates the JWT server-side — safer than getSession()
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect authenticated users away from auth pages
  const isAuthRoute = AUTH_ROUTES.some((path) => pathname.startsWith(path));
  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL("/account/profile", request.url));
  }

  // Redirect unauthenticated users to login with a callbackUrl
  const isProtectedRoute = PROTECTED_ROUTES.some((path) =>
    pathname.startsWith(path),
  );
  if (isProtectedRoute && !user) {
    const loginUrl = new URL("/auth", request.url);
    // Enforce internal path only — prevents open redirect attacks
    const safePath = pathname.startsWith("/") ? pathname : "/";
    loginUrl.searchParams.set("callbackUrl", safePath);
    return NextResponse.redirect(loginUrl);
  }

  // Check authentication then admin role for admin routes
  const isAdminRoute = ADMIN_ROUTES.some((path) => pathname.startsWith(path));
  if (isAdminRoute) {
    if (!user) {
      const loginUrl = new URL("/auth", request.url);
      // Enforce internal path only — prevents open redirect attacks
      const safePath = pathname.startsWith("/") ? pathname : "/";
      loginUrl.searchParams.set("callbackUrl", safePath);
      return NextResponse.redirect(loginUrl);
    }

    // Fetch role from profiles table and compare against ROLES constant
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== ROLES.ADMIN) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return response;
}

// Run on all routes except static assets
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
