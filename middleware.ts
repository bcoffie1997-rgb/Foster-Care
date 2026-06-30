import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase session on every request and redirects
 * unauthenticated users away from protected app routes.
 *
 * Protected prefixes cover the (app) route group. The caseworker /dashboard
 * and /settings routes are also included as they are added in later phases.
 */
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(toSet) {
          toSet.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          toSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh session — must be called before any redirect logic.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = req.nextUrl.pathname;

  const protectedPrefixes = [
    "/today",
    "/log",
    "/medications",
    "/children",
    "/incidents",
    "/appointments",
    "/reports",
    "/settings",
    "/dashboard",
    "/onboarding",
  ];

  const isProtected = protectedPrefixes.some((p) => path.startsWith(p));

  // While demo mode is active (no Supabase env vars set), skip auth enforcement
  // so the existing localStorage prototype still works.
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

  if (isProtected && !user && !demoMode) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  return res;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)).*)",
  ],
};
