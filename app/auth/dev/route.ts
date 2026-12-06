import { NextResponse, type NextRequest } from "next/server";
import { authClient, db } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

/**
 * Local testing only: sign in as any email without Google/SMS.
 * Enabled only when FQ_DEV_LOGIN=1 and NODE_ENV is not production.
 *   /auth/dev?email=test@example.com&next=/
 */
export async function GET(req: NextRequest) {
  if (process.env.FQ_DEV_LOGIN !== "1" || process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }
  const email = (req.nextUrl.searchParams.get("email") ?? "dev@finquett.test").toLowerCase();
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const { data, error } = await db().auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data.properties?.hashed_token) return NextResponse.json({ error: error?.message ?? "no link" }, { status: 500 });
  const supa = await authClient();
  const v = await supa.auth.verifyOtp({ token_hash: data.properties.hashed_token, type: "email" });
  if (v.error) return NextResponse.json({ error: v.error.message }, { status: 500 });
  return NextResponse.redirect(new URL(`/auth/finish${next ? `?next=${encodeURIComponent(next)}` : ""}`, req.url));
}
