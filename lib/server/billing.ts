import "server-only";
// Subscriptions on Postgres. Rows are written by:
//   - the web checkout (mock provider when STRIPE_SECRET_KEY is unset, so the flow works end to end in test),
//   - the Stripe webhook (web), and the RevenueCat webhook (App Store / Google Play).
// The plan a member gets is derived from these rows in lib/server/user.ts (planOf).
import { db } from "@/lib/supabase/server";
import { addPeriod, invoiceNo, nextBillingDate, PRICE, type Invoice, type PlanId, type Subscription, type TaxProfile } from "@/lib/api/billing";

export type SubRow = {
  id: string;
  user_id: string;
  store: "stripe" | "app_store" | "play_store" | "manual";
  store_ref: string;
  plan: PlanId;
  status: Subscription["status"];
  collection: "auto" | "invoice";
  method: { kind: "card"; brand: string; last4: string; exp: string } | { kind: "promptpay" } | null;
  email: string | null;
  trial_ends_at: string | null;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  next_plan: PlanId | null;
  started_at: string;
};

export function stripeEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function rowToSub(r: SubRow): Subscription {
  return {
    id: r.id,
    userId: r.user_id,
    store: r.store === "manual" ? "stripe" : r.store,
    storeRef: r.store_ref,
    plan: r.plan,
    status: r.status,
    collection: r.collection,
    trialEndsAt: r.trial_ends_at ?? undefined,
    currentPeriodEnd: r.current_period_end,
    cancelAtPeriodEnd: r.cancel_at_period_end,
    card: r.method?.kind === "card" ? { brand: r.method.brand, last4: r.method.last4, exp: r.method.exp } : undefined,
    email: r.email ?? undefined,
    nextPlan: r.next_plan ?? undefined,
    startedAt: r.started_at,
  };
}

export function subToRow(s: Subscription): Omit<SubRow, "current_period_start"> & { current_period_start?: string } {
  return {
    id: s.id,
    user_id: s.userId,
    store: s.store,
    store_ref: s.storeRef,
    plan: s.plan,
    status: s.status,
    collection: s.collection,
    method: s.card ? { kind: "card", ...s.card } : s.collection === "invoice" ? { kind: "promptpay" } : null,
    email: s.email ?? null,
    trial_ends_at: s.trialEndsAt ?? null,
    current_period_end: s.currentPeriodEnd,
    cancel_at_period_end: s.cancelAtPeriodEnd,
    next_plan: s.nextPlan ?? null,
    started_at: s.startedAt,
  };
}

/** The member's current subscription: the newest one that is not over. */
export async function dbSubscription(userId: string): Promise<Subscription | null> {
  const { data } = await db()
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .in("status", ["trialing", "active", "past_due", "pending"])
    .order("current_period_end", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? rowToSub(data as SubRow) : null;
}

/** One free trial per account, whatever store it was taken in. */
export async function dbTrialUsed(userId: string) {
  const [{ data: p }, { count }] = await Promise.all([
    db().from("profiles").select("trial_used").eq("id", userId).maybeSingle(),
    db().from("subscriptions").select("id", { count: "exact", head: true }).eq("user_id", userId).neq("store", "manual"),
  ]);
  return Boolean(p?.trial_used) || (count ?? 0) > 0;
}

export async function saveSub(s: Subscription) {
  const { error } = await db().from("subscriptions").upsert(subToRow(s));
  if (error) throw new Error(error.message);
  if (s.trialEndsAt) await db().from("profiles").update({ trial_used: true }).eq("id", s.userId);
}

export async function saveTax(userId: string, t: TaxProfile | null | undefined) {
  if (!t) return;
  await db().from("tax_profiles").upsert({ user_id: userId, name: t.name, tax_id: t.taxId, branch: t.branch, address: t.address, updated_at: new Date().toISOString() });
}

/** Open PromptPay invoice for the next period (mock provider). */
export async function openInvoice(s: Subscription) {
  const number = invoiceNo(s);
  const { data: existing } = await db().from("invoices").select("id").eq("number", number).eq("user_id", s.userId).maybeSingle();
  if (existing) return number;
  const plan = s.nextPlan ?? s.plan;
  const start = new Date(nextBillingDate(s));
  await db().from("invoices").insert({
    user_id: s.userId,
    subscription_id: s.id,
    number,
    plan,
    amount: PRICE[plan],
    status: "open",
    method: "promptpay",
    period_start: start.toISOString(),
    period_end: addPeriod(start, plan).toISOString(),
    due_at: start.toISOString(),
  });
  return number;
}

export async function markInvoicePaid(userId: string, number: string, storeRef?: string) {
  await db().from("invoices").update({ status: "paid", paid_at: new Date().toISOString(), store_ref: storeRef ?? null }).eq("user_id", userId).eq("number", number);
}

/** Paid card charge (mock provider) so it shows in billing history and the admin payments page. */
export async function recordCharge(s: Subscription, method: "card" | "promptpay") {
  const end = new Date(s.currentPeriodEnd);
  const start = s.plan === "pro_yearly" ? new Date(end.getTime() - 365 * 86400_000) : new Date(end.getTime() - 30 * 86400_000);
  await db().from("invoices").insert({
    user_id: s.userId,
    subscription_id: s.id,
    number: `${invoiceNo(s)}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
    plan: s.plan,
    amount: PRICE[s.plan],
    status: "paid",
    method,
    period_start: start.toISOString(),
    period_end: end.toISOString(),
    paid_at: new Date().toISOString(),
  });
}

/** Billing history from the invoices table, plus the upcoming charge. */
export async function dbInvoices(s: Subscription): Promise<Invoice[]> {
  const { data } = await db().from("invoices").select("number,plan,amount,status,period_start,period_end,paid_at,created_at,pdf_url").eq("user_id", s.userId).order("created_at", { ascending: false }).limit(24);
  const { PLAN_NAME, thaiRange, addDays } = await import("@/lib/api/billing");
  const list: Invoice[] = (data ?? [])
    .filter((i) => i.status === "paid" || i.status === "open")
    .map((i) => ({
      id: i.number,
      date: i.paid_at ?? i.created_at,
      label: `Pro ${PLAN_NAME[i.plan as PlanId]} ${thaiRange(i.period_start, addDays(i.period_end, -1))}`,
      amount: Number(i.amount),
      status: i.status as "paid" | "open",
      pdfUrl: i.pdf_url ?? undefined,
    }));
  if (!s.cancelAtPeriodEnd && !list.some((i) => i.status === "open")) {
    const due = nextBillingDate(s);
    const plan = s.nextPlan ?? s.plan;
    list.unshift({ id: invoiceNo(s), date: due, label: `Pro ${PLAN_NAME[plan]} ${thaiRange(due, addDays(addPeriod(due, plan), -1))}`, amount: PRICE[plan], status: "upcoming" });
  }
  return list;
}
