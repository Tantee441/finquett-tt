import "server-only";
// Stripe adapter for web subscriptions. Card: Stripe Checkout (hosted, card data never touches us).
// PromptPay: a `send_invoice` subscription whose invoices are paid on Stripe's hosted invoice page.
// The webhook (app/api/billing/stripe/webhook) keeps the `subscriptions` and `invoices` rows in sync.
import Stripe from "stripe";
import { db } from "@/lib/supabase/server";
import type { PlanId, PayMethod } from "@/lib/api/billing";
import { saveSub, type SubRow } from "./billing";

let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("STRIPE_SECRET_KEY is not set");
  return (client ??= new Stripe(process.env.STRIPE_SECRET_KEY, { httpClient: Stripe.createFetchHttpClient() }));
}

export function priceId(plan: PlanId) {
  const id = plan === "pro_yearly" ? process.env.STRIPE_PRICE_YEARLY : process.env.STRIPE_PRICE_MONTHLY;
  if (!id) throw new Error(`ยังไม่ได้ตั้ง ${plan === "pro_yearly" ? "STRIPE_PRICE_YEARLY" : "STRIPE_PRICE_MONTHLY"}`);
  return id;
}

function planOfPrice(id: string | undefined): PlanId {
  return id && id === process.env.STRIPE_PRICE_YEARLY ? "pro_yearly" : "pro_monthly";
}

export async function ensureCustomer(userId: string, email: string) {
  const { data: p } = await db().from("profiles").select("stripe_customer_id,name").eq("id", userId).maybeSingle();
  if (p?.stripe_customer_id) return p.stripe_customer_id as string;
  const c = await stripe().customers.create({ email: email || undefined, name: p?.name || undefined, metadata: { user_id: userId } });
  await db().from("profiles").update({ stripe_customer_id: c.id }).eq("id", userId);
  return c.id;
}

/** Start a web subscription. Returns where to send the browser. */
export async function startCheckout(o: { userId: string; email: string; plan: PlanId; method: PayMethod; trialDays: number | null; origin: string }) {
  const customer = await ensureCustomer(o.userId, o.email);
  const meta = { user_id: o.userId };
  if (o.method === "card") {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      customer,
      client_reference_id: o.userId,
      line_items: [{ price: priceId(o.plan), quantity: 1 }],
      subscription_data: { metadata: meta, ...(o.trialDays ? { trial_period_days: o.trialDays } : {}) },
      metadata: meta,
      success_url: `${o.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${o.origin}/checkout?plan=${o.plan}`,
    });
    return session.url!;
  }
  const sub = await stripe().subscriptions.create({
    customer,
    items: [{ price: priceId(o.plan) }],
    collection_method: "send_invoice",
    days_until_due: 3,
    payment_settings: { payment_method_types: ["promptpay"] },
    metadata: meta,
    ...(o.trialDays ? { trial_period_days: o.trialDays } : {}),
  });
  await syncSubscription(sub);
  if (o.trialDays) return "/checkout/success";
  const invId = typeof sub.latest_invoice === "string" ? sub.latest_invoice : sub.latest_invoice?.id;
  if (!invId) return "/profile/billing";
  let inv = await stripe().invoices.retrieve(invId);
  if (inv.status === "draft") inv = await stripe().invoices.finalizeInvoice(invId);
  return inv.hosted_invoice_url ?? "/profile/billing";
}

const STATUS: Record<string, SubRow["status"]> = {
  trialing: "trialing",
  active: "active",
  past_due: "past_due",
  unpaid: "past_due",
  canceled: "canceled",
  incomplete: "pending",
  incomplete_expired: "expired",
  paused: "expired",
};

/** Upsert our row from a Stripe subscription (webhook or right after creating it). */
export async function syncSubscription(s: Stripe.Subscription) {
  const full = typeof s.default_payment_method === "string" ? await stripe().subscriptions.retrieve(s.id, { expand: ["default_payment_method", "customer"] }) : s;
  const item = full.items.data[0];
  const userId = full.metadata?.user_id || (typeof full.customer === "object" && "metadata" in full.customer ? full.customer.metadata?.user_id : undefined);
  if (!userId) throw new Error(`subscription ${s.id} has no user_id metadata`);
  const pm = typeof full.default_payment_method === "object" ? full.default_payment_method : null;
  const email = typeof full.customer === "object" && "email" in full.customer ? full.customer.email : null;
  const { data: prev } = await db().from("subscriptions").select("next_plan").eq("id", s.id).maybeSingle();
  const iso = (t: number | null | undefined) => (t ? new Date(t * 1000).toISOString() : null);
  await saveSub({
    id: s.id,
    userId,
    store: "stripe",
    storeRef: s.id,
    plan: planOfPrice(item?.price.id),
    status: STATUS[full.status] ?? "expired",
    collection: full.collection_method === "send_invoice" ? "invoice" : "auto",
    trialEndsAt: iso(full.trial_end) ?? undefined,
    currentPeriodEnd: iso(item?.current_period_end) ?? new Date().toISOString(),
    cancelAtPeriodEnd: full.cancel_at_period_end,
    card: pm?.card ? { brand: pm.card.brand.toUpperCase(), last4: pm.card.last4, exp: `${String(pm.card.exp_month).padStart(2, "0")}/${String(pm.card.exp_year).slice(-2)}` } : undefined,
    email: email ?? undefined,
    nextPlan: full.schedule ? (prev?.next_plan ?? undefined) : undefined,
    startedAt: iso(full.start_date) ?? new Date().toISOString(),
  });
  return userId;
}

/** Mirror a Stripe invoice into `invoices` (history + admin payments). */
export async function syncInvoice(inv: Stripe.Invoice) {
  const subId = inv.parent?.subscription_details?.subscription;
  const sid = typeof subId === "string" ? subId : subId?.id;
  if (!sid || !inv.number) return;
  const { data: sub } = await db().from("subscriptions").select("user_id,plan").eq("id", sid).maybeSingle();
  if (!sub) return;
  const line = inv.lines.data[0];
  const status = inv.status === "paid" ? "paid" : inv.status === "void" ? "void" : inv.status === "uncollectible" ? "failed" : "open";
  const row = {
    user_id: sub.user_id,
    subscription_id: sid,
    number: inv.number,
    plan: (() => { const pr = line?.pricing?.price_details?.price; return pr ? planOfPrice(typeof pr === "string" ? pr : pr.id) : sub.plan; })(),
    amount: inv.total / 100,
    status: inv.attempted && inv.status === "open" && inv.collection_method === "charge_automatically" ? "failed" : status,
    method: inv.collection_method === "send_invoice" ? "promptpay" : "card",
    period_start: new Date((line?.period.start ?? inv.created) * 1000).toISOString(),
    period_end: new Date((line?.period.end ?? inv.created) * 1000).toISOString(),
    due_at: inv.due_date ? new Date(inv.due_date * 1000).toISOString() : null,
    paid_at: inv.status_transitions?.paid_at ? new Date(inv.status_transitions.paid_at * 1000).toISOString() : null,
    pdf_url: inv.invoice_pdf ?? inv.hosted_invoice_url ?? null,
    store_ref: inv.id,
  };
  if (inv.total === 0) return; // trial start invoices
  const { data: existing } = await db().from("invoices").select("id").eq("store_ref", inv.id).maybeSingle();
  if (existing) await db().from("invoices").update(row).eq("id", existing.id);
  else await db().from("invoices").insert(row);
  if (status === "open" && inv.collection_method === "send_invoice" && inv.hosted_invoice_url) {
    await db().from("notifications").insert({ user_id: sub.user_id, kind: "system", title: `ใบแจ้งหนี้ Pro ${inv.total / 100} บาท`, body: "สแกน QR PromptPay จ่ายก่อนครบกำหนดเพื่อใช้ Pro ต่อ", href: inv.hosted_invoice_url });
  }
}

/** cancel | resume | switch | unswitch | promptpay | portal. Returns a redirect for `portal`. */
export async function manage(subId: string, action: string, origin: string): Promise<string | null> {
  const s = await stripe().subscriptions.retrieve(subId);
  if (action === "cancel" || action === "resume") {
    await syncSubscription(await stripe().subscriptions.update(subId, { cancel_at_period_end: action === "cancel" }));
    return null;
  }
  if (action === "switch") {
    const current = planOfPrice(s.items.data[0]?.price.id);
    const next: PlanId = current === "pro_yearly" ? "pro_monthly" : "pro_yearly";
    const sched = s.schedule ? await stripe().subscriptionSchedules.retrieve(typeof s.schedule === "string" ? s.schedule : s.schedule.id) : await stripe().subscriptionSchedules.create({ from_subscription: subId });
    const phase = sched.phases[0];
    await stripe().subscriptionSchedules.update(sched.id, {
      end_behavior: "release",
      phases: [
        { items: [{ price: priceId(current), quantity: 1 }], start_date: phase.start_date, end_date: phase.end_date },
        { items: [{ price: priceId(next), quantity: 1 }], duration: { interval: next === "pro_yearly" ? "year" : "month", interval_count: 1 } },
      ],
    });
    await db().from("subscriptions").update({ next_plan: next }).eq("id", subId);
    return null;
  }
  if (action === "unswitch") {
    if (s.schedule) await stripe().subscriptionSchedules.release(typeof s.schedule === "string" ? s.schedule : s.schedule.id);
    await db().from("subscriptions").update({ next_plan: null }).eq("id", subId);
    return null;
  }
  if (action === "promptpay") {
    await syncSubscription(await stripe().subscriptions.update(subId, { collection_method: "send_invoice", days_until_due: 3, payment_settings: { payment_method_types: ["promptpay"] } }));
    return null;
  }
  if (action === "portal") {
    const customer = typeof s.customer === "string" ? s.customer : s.customer.id;
    const portal = await stripe().billingPortal.sessions.create({ customer, return_url: `${origin}/profile/billing` });
    return portal.url;
  }
  throw new Error("unknown action");
}
