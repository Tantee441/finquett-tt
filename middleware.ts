import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { HOSTS, hostFor, hostKind } from "@/lib/hosts";
import { LANG_HEADER } from "@/lib/i18n";

// Routes that need a session. `/` decides landing vs home itself.
const PROTECTED = ["/news", "/ai", "/story", "/wrap", "/profile", "/notifications", "/pro", "/welcome", "/permission", "/signup", "/checkout"];

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SUPABASE = !!SUPA_URL && !!SUPA_KEY && process.env.PREVIEW_EXPORT !== "1";

function toLogin(req: NextRequest, path: string) {
  const url = req.nextUrl.clone();
  url.pathname = path;
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // /en is the English website; tell the pages (lib/lang-server.ts). Never trust a client-sent value.
  req.headers.delete(LANG_HEADER);
  if (pathname === "/en" || pathname.startsWith("/en/")) req.headers.set(LANG_HEADER, "en");

  // Split domains: website / app / backoffice (lib/hosts.ts). Inactive on other hosts.
  const kind = hostKind(req.headers.get("host"));
  if (kind) {
    if (kind === "admin" && pathname === "/") return NextResponse.redirect(new URL("/admin", req.url), 307);
    const target = hostFor(kind, pathname);
    if (target) {
      const url = new URL(pathname + req.nextUrl.search, `https://${HOSTS[target]}`);
      return NextResponse.redirect(url, 307);
    }
  }
  const isAdmin = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (!SUPABASE) {
    // Mock mode. Dev switch: ?plan=free|pro (HANDOFF §2), stored in a cookie so it sticks while browsing.
    const plan = searchParams.get("plan");
    if (plan === "free" || plan === "pro") {
      const url = req.nextUrl.clone();
      url.searchParams.delete("plan");
      const res = NextResponse.redirect(url);
      res.cookies.set("fq_plan", plan, { path: "/", sameSite: "lax" });
      return res;
    }
    const signedIn = req.cookies.get("fq_session")?.value === "1";
    if (!signedIn && isProtected) return toLogin(req, "/login");
    return NextResponse.next({ request: { headers: req.headers } });
  }

  // Supabase mode: refresh the auth cookies on every request (pattern from @supabase/ssr).
  let res = NextResponse.next({ request: req });
  const supa = createServerClient(SUPA_URL, SUPA_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) req.cookies.set(name, value);
        res = NextResponse.next({ request: req });
        for (const { name, value, options } of list) res.cookies.set(name, value, options);
      },
    },
  });
  const { data } = await supa.auth.getUser();
  const signedIn = !!data.user;

  if (!signedIn && isAdmin) return toLogin(req, "/admin/login");
  // On the app domain the landing page lives on the website: signed-out visitors to `/`
  // (the logo and "หน้าแรก" links, sign-out) go there.
  if (!signedIn && kind === "app" && pathname === "/") return NextResponse.redirect(`https://${HOSTS.web}/`, 307);
  if (!signedIn && isProtected) return toLogin(req, "/login");
  return res;
}

export const config = {
  matcher: ["/((?!_next|api|auth|landing|brand|download|files|og.png|icon.svg|favicon.ico|.*\\.(?:png|jpg|svg|webp|ico)$).*)"],
};
