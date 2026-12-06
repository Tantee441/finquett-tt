import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/safe-next";
import { supabaseEnabled } from "@/lib/supabase/env";


/**
 * Sign-in entry for Google / Apple (`?provider=google|apple&next=/path`).
 * Supabase mode: redirect to the provider through Supabase Auth, back to /auth/callback.
 * Mock mode: every method succeeds; `new=1` forces the signup flow.
 */
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));

  if (supabaseEnabled()) {
    const provider = req.nextUrl.searchParams.get("provider") === "apple" ? "apple" : "google";
    const { authClient } = await import("@/lib/supabase/server");
    const supa = await authClient();
    const redirectTo = new URL(`/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ""}`, req.nextUrl.origin).toString();
    const { data, error } = await supa.auth.signInWithOAuth({ provider, options: { redirectTo } });
    if (error || !data.url) {
      return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error?.message ?? "oauth")}`, req.url));
    }
    return NextResponse.redirect(data.url);
  }

  const forced = req.nextUrl.searchParams.get("new");
  const isNew = forced ? forced !== "0" : req.cookies.get("fq_registered")?.value !== "1";
  const dest = isNew ? "/signup/name" : next ?? "/";
  const res = NextResponse.redirect(new URL(dest, req.url));
  res.cookies.set("fq_session", "1", { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
  return res;
}
