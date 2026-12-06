import { cookies } from "next/headers";
import { PLAN_COOKIE } from "./session";
import { demoSub, parseSub, SUB_COOKIE, TRIAL_USED_COOKIE, type Subscription } from "./api/billing";

/**
 * Current subscription for the signed-in user (mock: cookie). With Supabase this
 * becomes a `subscriptions` row kept up to date by Stripe webhooks. Store billing is not sold yet.
 */
export async function getSubscription(userId = "u_demo"): Promise<Subscription | null> {
  const jar = await cookies();
  const s = parseSub(jar.get(SUB_COOKIE)?.value);
  if (s) return s;
  return jar.get(PLAN_COOKIE)?.value === "pro" ? demoSub(userId) : null;
}

export async function trialUsed(): Promise<boolean> {
  const jar = await cookies();
  return jar.get(TRIAL_USED_COOKIE)?.value === "1" || !!jar.get(SUB_COOKIE)?.value;
}
