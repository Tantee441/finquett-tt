import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * RevenueCat webhook for App Store / Google Play subscriptions.
 * In RevenueCat set the webhook URL to /api/billing/revenuecat/webhook and the Authorization
 * header to `Bearer $REVENUECAT_WEBHOOK_SECRET`. The app must log in to RevenueCat with the
 * Supabase user id as app_user_id. Product ids containing "year" map to the yearly plan.
 */
type RcEvent = {
  id: string;
  type: string;
  app_user_id: string;
  original_app_user_id?: string;
  product_id: string;
  new_product_id?: string;
  store: string;
  period_type?: string;
  purchased_at_ms?: number;
  expiration_at_ms?: number | null;
  original_transaction_id?: string;
  transaction_id?: string;
  price_in_purchased_currency?: number;
  currency?: string;
  environment?: string;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  const secret = process.env.REVENUECAT_WEBHOOK_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const { event } = (await req.json().catch(() => ({}))) as { event?: RcEvent };
  if (!event?.id) return NextResponse.json({ ok: false }, { status: 400 });
  const { db } = await import("@/lib/supabase/server");
  const { error: dup } = await db().from("billing_events").insert({ id: `rc_${event.id}`, provider: "revenuecat", type: event.type, payload: event });
  if (dup?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });

  const userId = [event.app_user_id, event.original_app_user_id].find((u) => u && UUID.test(u));
  const store = event.store === "APP_STORE" || event.store === "MAC_APP_STORE" ? "app_store" : event.store === "PLAY_STORE" ? "play_store" : null;
  if (!userId || !store || event.type === "TEST") return NextResponse.json({ ok: true, ignored: true });

  const ref = event.original_transaction_id || event.transaction_id || event.id;
  const id = `rc_${store}_${ref}`.slice(0, 120);
  const product = event.new_product_id || event.product_id;
  const plan = /year|annual/i.test(product) ? "pro_yearly" : "pro_monthly";
  const iso = (ms?: number | null) => (ms ? new Date(ms).toISOString() : null);
  const end = iso(event.expiration_at_ms) ?? new Date(Date.now() + 30 * 86400_000).toISOString();
  const trial = event.period_type === "TRIAL";

  const base = { id, user_id: userId, store, store_ref: ref, plan, collection: "auto", method: null, current_period_end: end };
  let row: Record<string, unknown> | null = null;
  switch (event.type) {
    case "INITIAL_PURCHASE":
    case "RENEWAL":
    case "UNCANCELLATION":
    case "PRODUCT_CHANGE":
    case "SUBSCRIPTION_EXTENDED":
      row = { ...base, status: trial ? "trialing" : "active", trial_ends_at: trial ? end : null, cancel_at_period_end: false };
      break;
    case "CANCELLATION":
      row = { ...base, status: trial ? "trialing" : "active", cancel_at_period_end: true };
      break;
    case "BILLING_ISSUE":
      row = { ...base, status: "past_due" };
      break;
    case "EXPIRATION":
      row = { ...base, status: "expired", cancel_at_period_end: true };
      break;
  }
  if (row) {
    const { error } = await db().from("subscriptions").upsert(row);
    if (error) {
      await db().from("billing_events").delete().eq("id", `rc_${event.id}`);
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
    }
    if (trial) await db().from("profiles").update({ trial_used: true, platform: store === "app_store" ? "ios" : "android" }).eq("id", userId);
  }
  // Paid renewals and first purchases go into the payments ledger.
  if ((event.type === "INITIAL_PURCHASE" || event.type === "RENEWAL") && !trial && event.price_in_purchased_currency) {
    await db().from("invoices").insert({
      user_id: userId,
      subscription_id: id,
      number: `${store === "app_store" ? "IOS" : "GP"}-${event.transaction_id ?? event.id}`.slice(0, 60),
      plan,
      amount: event.price_in_purchased_currency,
      status: "paid",
      method: store === "app_store" ? "apple" : "google",
      period_start: iso(event.purchased_at_ms) ?? new Date().toISOString(),
      period_end: end,
      paid_at: iso(event.purchased_at_ms) ?? new Date().toISOString(),
      store_ref: event.transaction_id ?? null,
    });
  }
  return NextResponse.json({ ok: true });
}
