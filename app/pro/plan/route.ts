import { NextResponse, type NextRequest } from "next/server";

import { demoSub, encodeSub, SUB_COOKIE, TRIAL_USED_COOKIE, type Store } from "@/lib/api/billing";

/**
 * Test switch (not linked for real users once billing is live):
 * `set=free` clears the mock subscription and trial flag;
 * `set=pro&store=app_store|play_store|stripe` creates a demo subscription,
 * e.g. to see the in-app management screen.
 */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const pro = q.get("set") === "pro";
  const opts = { path: "/", sameSite: "lax" as const, maxAge: 60 * 60 * 24 * 365 };
  const res = NextResponse.redirect(new URL(pro ? "/profile/billing" : "/pro", req.url));
  res.cookies.set("fq_plan", pro ? "pro" : "free", opts);
  if (pro) {
    const s = q.get("store");
    const store: Store = s === "app_store" || s === "play_store" ? s : "stripe";
    res.cookies.set(SUB_COOKIE, encodeSub(demoSub("u_demo", new Date(), store)), opts);
    res.cookies.set(TRIAL_USED_COOKIE, "1", opts);
  } else {
    res.cookies.delete(SUB_COOKIE);
    res.cookies.delete(TRIAL_USED_COOKIE);
  }
  return res;
}
