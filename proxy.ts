import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { checkAdminRole } from "@/lib/validator/auth/adminAuth";
import { isFraudIP } from "./lib/validator/ipCheck";

// ─── Rate limiters ────────────────────────────────────────────────────────────

// ✅ CRITICAL FIX: Only initialize rate limiters if Redis is configured
// This prevents middleware from hanging when Upstash credentials are missing
// In development: rate limiting is skipped (faster)
// In production: rate limiting works if UPSTASH_REDIS_REST_URL is set

let strictLimiter: Ratelimit | null = null;
let searchLimiter: Ratelimit | null = null;
let chatLimiterAuth: Ratelimit | null = null;
let chatLimiterGuest: Ratelimit | null = null;

if (
  process.env.UPSTASH_REDIS_REST_URL &&
  process.env.UPSTASH_REDIS_REST_TOKEN
) {
  try {
    strictLimiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(10, "10 s"),
    });

    searchLimiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(30, "10 s"),
    });

    chatLimiterAuth = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(20, "60 s"),
    });

    chatLimiterGuest = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(5, "60 s"),
    });
  } catch (error) {
    console.warn("[proxy] Redis initialization failed:", error);
  }
}

// ─── Route config ─────────────────────────────────────────────────────────────
const CHAT_RATE_LIMITED_PATHS = ["/api/chat"];

const STRICT_RATE_LIMITED_PATHS = [
  "/api/auth",
  "/auth/callback",
  "/api/invoice",
  "/api/newsletter",
  "/api/upload",
  "/api/fb-catalogue",
  "/api/send-order-email",
  "/api/revalidate",
  "/api/steadfast",
];

const SEARCH_RATE_LIMITED_PATHS = ["/api/products"];

const PROTECTED_ROUTES = ["/account", "/checkout", "/api/track"];

const ADMIN_ROUTES = ["/admin"];

//  these are the actual auth page routes in your app
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    request.headers.get("x-real-ip") ??
    "127.0.0.1"
  );
}

function rateLimitResponse(limit: number, remaining: number, reset: number) {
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

function chatRateLimitResponse(
  limit: number,
  remaining: number,
  reset: number,
) {
  return NextResponse.json(
    {
      error: "Too many messages. Please wait before sending another.",
      retryAfter: Math.ceil((reset - Date.now()) / 1000),
    },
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

// ─── Middleware ───────────────────────────────────────────────────────────────

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request);

  const fraud = await isFraudIP(ip);
  if (fraud) {
    return new NextResponse("Access Denied", { status: 403 });
  }

  // ── Session refresh ──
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

  // ── Chat rate limiting (user-based) ──
  const isChatLimited = CHAT_RATE_LIMITED_PATHS.some((path) =>
    pathname.startsWith(path),
  );
  if (isChatLimited && chatLimiterAuth && chatLimiterGuest) {
    try {
      const limiter = user ? chatLimiterAuth : chatLimiterGuest;
      const identifier = user?.id || ip;

      const { success, limit, remaining, reset } = await limiter.limit(
        `chat:${identifier}`,
      );

      if (!success) return chatRateLimitResponse(limit, remaining, reset);
    } catch (error) {
      // Redis connection failed - allow request to proceed
      console.warn(
        "[proxy] Chat rate limiter error:",
        error instanceof Error ? error.message : "Unknown error",
      );
      // Continue without rate limiting
    }
  }
  // If no rate limiter initialized or error, request proceeds

  // ── Strict rate limiting ──
  const isStrictLimited = STRICT_RATE_LIMITED_PATHS.some((path) =>
    pathname.startsWith(path),
  );
  if (isStrictLimited && strictLimiter) {
    try {
      const { success, limit, remaining, reset } = await strictLimiter.limit(
        `strict:${ip}:${pathname}`,
      );
      if (!success) return rateLimitResponse(limit, remaining, reset);
    } catch (error) {
      // Redis connection failed - allow request to proceed
      console.warn(
        "[proxy] Strict rate limiter error:",
        error instanceof Error ? error.message : "Unknown error",
      );
      // Continue without rate limiting
    }
  }
  // If no rate limiter initialized or error, request proceeds

  // ── Relaxed rate limiting (search / products) ──
  const isSearchLimited = SEARCH_RATE_LIMITED_PATHS.some((path) =>
    pathname.startsWith(path),
  );
  if (isSearchLimited && searchLimiter) {
    try {
      const { success, limit, remaining, reset } = await searchLimiter.limit(
        `search:${ip}`,
      );
      if (!success) return rateLimitResponse(limit, remaining, reset);
    } catch (error) {
      // Redis connection failed - allow request to proceed
      console.warn(
        "[proxy] Search rate limiter error:",
        error instanceof Error ? error.message : "Unknown error",
      );
      // Continue without rate limiting
    }
  }
  // If no rate limiter initialized or error, request proceeds

  // ── Redirect authenticated users away from auth pages ──
  const isAuthRoute = AUTH_ROUTES.some((path) => pathname.startsWith(path));
  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL("/account/profile", request.url));
  }

  // ── Redirect unauthenticated users to login ──
  const isProtectedRoute = PROTECTED_ROUTES.some((path) =>
    pathname.startsWith(path),
  );
  if (isProtectedRoute && !user) {
    //  /login instead of /auth, use "next" param to match checkout page
    const loginUrl = new URL("/login", request.url);
    const safePath = pathname.startsWith("/") ? pathname : "/";
    loginUrl.searchParams.set("next", safePath);
    return NextResponse.redirect(loginUrl);
  }

  // ── Admin route guard ──
  const isAdminRoute = ADMIN_ROUTES.some((path) => pathname.startsWith(path));
  if (isAdminRoute) {
    if (!user) {
      //  /login instead of /auth
      const loginUrl = new URL("/login", request.url);
      const safePath = pathname.startsWith("/") ? pathname : "/";
      loginUrl.searchParams.set("next", safePath);
      return NextResponse.redirect(loginUrl);
    }

    const isAdmin = await checkAdminRole(supabase, user.id);
    if (!isAdmin) {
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
