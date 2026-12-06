import { NextResponse, type NextRequest } from "next/server";

/** Mock sign-in: OTP / Google / Apple all succeed (HANDOFF §2). `new=1` sends the user through signup. */
export function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next");
  // Existing account (finished signup before) → home; otherwise signup. `new=1|0` forces either.
  const forced = req.nextUrl.searchParams.get("new");
  const isNew = forced ? forced !== "0" : req.cookies.get("fq_registered")?.value !== "1";
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  const dest = isNew ? "/signup/name" : safeNext ?? "/";
  const res = NextResponse.redirect(new URL(dest, req.url));
  res.cookies.set("fq_session", "1", { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
  return res;
}
