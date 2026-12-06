import { NextResponse, type NextRequest } from "next/server";

/** Mock checkout until payments are wired: `set=pro` starts the trial, `set=free` returns to Free. */
export function GET(req: NextRequest) {
  const set = req.nextUrl.searchParams.get("set") === "pro" ? "pro" : "free";
  const res = NextResponse.redirect(new URL(set === "pro" ? "/pro?started=1" : "/pro", req.url));
  res.cookies.set("fq_plan", set, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return res;
}
