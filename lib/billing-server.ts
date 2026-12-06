import { cookies } from "next/headers";
import { PLAN_COOKIE } from "./session";
import { supabaseEnabled } from "./supabase/env";
import { demoSub, invoicesFor, parseSub, SUB_COOKIE, TRIAL_USED_COOKIE, type Invoice, type Subscription } from "./api/billing";

/**
 * Current subscription for the signed-in user. Supabase: the `subscriptions` row kept up to date
 * by checkout and the Stripe / RevenueCat webhooks. Mock: a cookie.
 */
export async function getSubscription(userId = "u_demo"): Promise<Subscription | null> {
  if (supabaseEnabled()) {
    const { dbSubscription } = await import("./server/billing");
    return userId === "u_demo" ? null : dbSubscription(userId);
  }
  const jar = await cookies();
  const s = parseSub(jar.get(SUB_COOKIE)?.value);
  if (s) return s;
  return jar.get(PLAN_COOKIE)?.value === "pro" ? demoSub(userId) : null;
}

export async function trialUsed(): Promise<boolean> {
  if (supabaseEnabled()) {
    const { authUser } = await import("./server/user");
    const { dbTrialUsed } = await import("./server/billing");
    const user = await authUser();
    return user ? dbTrialUsed(user.id) : false;
  }
  const jar = await cookies();
  return jar.get(TRIAL_USED_COOKIE)?.value === "1" || !!jar.get(SUB_COOKIE)?.value;
}

/** Billing history: invoices table (Supabase) or derived from the mock subscription. */
export async function getInvoices(sub: Subscription): Promise<Invoice[]> {
  if (supabaseEnabled()) {
    const { dbInvoices } = await import("./server/billing");
    return dbInvoices(sub);
  }
  return invoicesFor(sub);
}
