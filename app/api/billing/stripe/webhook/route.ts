import { NextResponse } from "next/server";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

/**
 * Stripe webhook. Set the endpoint to /api/billing/stripe/webhook and STRIPE_WEBHOOK_SECRET.
 * Events: checkout.session.completed, customer.subscription.created|updated|deleted,
 * invoice.finalized|paid|payment_failed|voided|marked_uncollectible.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return NextResponse.json({ ok: false }, { status: 503 });
  const { stripe, syncSubscription, syncInvoice } = await import("@/lib/server/stripe");
  const { db } = await import("@/lib/supabase/server");
  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await req.text(), req.headers.get("stripe-signature") ?? "", secret, undefined, Stripe.createSubtleCryptoProvider());
  } catch {
    return NextResponse.json({ ok: false, error: "bad signature" }, { status: 400 });
  }
  // Idempotency: Stripe retries; each event is handled once.
  const { error: dup } = await db().from("billing_events").insert({ id: event.id, provider: "stripe", type: event.type, payload: event as unknown as object });
  if (dup?.code === "23505") return NextResponse.json({ ok: true, duplicate: true });

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object;
        if (s.subscription) await syncSubscription(await stripe().subscriptions.retrieve(typeof s.subscription === "string" ? s.subscription : s.subscription.id));
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object);
        break;
      case "invoice.finalized":
      case "invoice.paid":
      case "invoice.payment_failed":
      case "invoice.voided":
      case "invoice.marked_uncollectible":
        await syncInvoice(event.data.object);
        break;
    }
  } catch (e) {
    // Let Stripe retry: forget the event so the retry is processed.
    await db().from("billing_events").delete().eq("id", event.id);
    console.error("stripe webhook", event.type, e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
