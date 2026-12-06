import { NextResponse, type NextRequest } from "next/server";

// Routes that need a (mock) session. `/` decides landing vs home itself.
const PROTECTED = ["/news", "/ai", "/story", "/wrap", "/profile", "/notifications", "/pro", "/welcome", "/permission", "/signup", "/checkout"];

/**
 * TODO(admin-auth): `/admin` is intentionally open in this mock.
 * Before production, require an admin session here and redirect to `/admin/login`.
 * Do not reuse the member cookie `fq_session` — admins live in `admin_users`.
 * The layout also calls `assertAdminAccess()` in `lib/admin/auth.ts`.
 */
function adminSessionAllowed(_req: NextRequest): boolean {
  return true;
}

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (pathname.startsWith("/admin") && !adminSessionAllowed(req)) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  // Dev switch: ?plan=free|pro (HANDOFF §2) — stored in a cookie so it sticks while browsing.
  const plan = searchParams.get("plan");
  if (plan === "free" || plan === "pro") {
    const url = req.nextUrl.clone();
    url.searchParams.delete("plan");
    const res = NextResponse.redirect(url);
    res.cookies.set("fq_plan", plan, { path: "/", sameSite: "lax" });
    return res;
  }

  const signedIn = req.cookies.get("fq_session")?.value === "1";
  if (!signedIn && PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|auth|landing|brand|og.png|icon.svg|favicon.ico).*)"],
};
