import { NextResponse, type NextRequest } from "next/server";

// Routes that need a (mock) session. `/` decides landing vs home itself.
const PROTECTED = ["/news", "/ai", "/story", "/wrap", "/profile", "/notifications", "/pro", "/welcome", "/permission", "/signup"];

export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // Dev switch: ?plan=free|pro (HANDOFF §2) — stored in a cookie so it sticks while browsing.
  const plan = searchParams.get("plan");
  if (plan === "free" || plan === "pro") {
    const url = req.nextUrl.clone();
    url.searchParams.delete("plan");
    const res = NextResponse.redirect(url);
    res.cookies.set("fq_plan", plan, { path: "/", sameSite: "lax" });
    return res;
  }

  // Desktop/tablet: notification settings live in the right column of /notifications (HANDOFF §10).
  if (pathname === "/notifications/settings") {
    const url = req.nextUrl.clone();
    url.pathname = "/notifications";
    url.hash = "settings";
    return NextResponse.redirect(url);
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
