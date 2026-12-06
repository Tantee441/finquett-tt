import type { NextResponse } from "next/server";
import { encodeSub, SUB_COOKIE, TRIAL_USED_COOKIE, type Subscription } from "@/lib/api/billing";

const YEAR = 60 * 60 * 24 * 365;

/** Mock "webhook" side effect: persist the subscription and the derived plan. */
export function writeSub(res: NextResponse, sub: Subscription | null, pro: boolean) {
  const opts = { path: "/", sameSite: "lax" as const, maxAge: YEAR };
  if (sub) res.cookies.set(SUB_COOKIE, encodeSub(sub), opts);
  else res.cookies.delete(SUB_COOKIE);
  res.cookies.set("fq_plan", pro ? "pro" : "free", opts);
  if (sub) res.cookies.set(TRIAL_USED_COOKIE, "1", opts);
}
