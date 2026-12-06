import { NextResponse, type NextRequest } from "next/server";

/** Mock sign-in: OTP / Google / Apple all succeed (HANDOFF §2). `new=1` sends the user through signup. */
export function GET(req: NextRequest) {
  const next = req.nextUrl.searchParams.get("next");
  const isNew = req.nextUrl.searchParams.get("new") !== "0";
  const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : isNew ? "/signup/name" : "/";
  const res = NextResponse.redirect(new URL(dest, req.url));
  res.cookies.set("fq_session", "1", { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
  return res;
}
