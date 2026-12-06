import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";
import { safeNext } from "@/lib/safe-next";

export async function GET(req: NextRequest) {
  const dest = req.nextUrl.searchParams.get("reason") === "suspended" ? "/login?error=suspended" : safeNext(req.nextUrl.searchParams.get("next")) ?? "/";
  const res = NextResponse.redirect(new URL(dest, req.url));
  if (supabaseEnabled()) {
    const { authClient } = await import("@/lib/supabase/server");
    await (await authClient()).auth.signOut();
  }
  res.cookies.delete("fq_session");
  return res;
}
