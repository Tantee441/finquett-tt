import { NextResponse, type NextRequest } from "next/server";
import { isProActive, mockCheckout } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { supabaseEnabled } from "@/lib/supabase/env";
import type { Subscription } from "@/lib/api/billing";
import { writeSub } from "../_util";

/**
 * POST /api/billing/manage {action}: cancel | resume | switch | unswitch | method.
 * Real: Stripe `cancel_at_period_end`, or a subscription schedule for the
 * billing-cycle change at the next renewal. Store subscriptions are refused:
 * people manage those in App Store / Google Play.
 */
export async function POST(req: NextRequest) {
  let userId: string | undefined;
  if (supabaseEnabled()) {
    const { authUser } = await import("@/lib/server/user");
    userId = (await authUser())?.id;
    if (!userId) return NextResponse.json({ ok: false, message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }
  const sub = await getSubscription(userId);
  if (!sub) return NextResponse.json({ ok: false, message: "ไม่มีแพ็กเกจ Pro" }, { status: 404 });
  if (sub.store !== "stripe") return NextResponse.json({ ok: false, message: "จัดการที่ร้านค้าที่สมัคร" }, { status: 409 });
  const body = (await req.json().catch(() => ({}))) as { action?: string; method?: string; card?: { number: string; exp: string; cvc: string; name: string } };
  const { action } = body;
  // Real Stripe subscription: Stripe changes it, the webhook (and syncSubscription) update our row.
  if (supabaseEnabled() && !sub.storeRef.startsWith("mock:")) {
    const { manage } = await import("@/lib/server/stripe");
    const { dbSubscription } = await import("@/lib/server/billing");
    const map: Record<string, string> = { cancel: "cancel", resume: "resume", switch: "switch", unswitch: "unswitch" };
    const stripeAction = action === "method" ? (body.method === "promptpay" ? "promptpay" : "portal") : map[action ?? ""];
    if (!stripeAction) return NextResponse.json({ ok: false, message: "unknown action" }, { status: 400 });
    try {
      const redirect = await manage(sub.storeRef, stripeAction, new URL(req.url).origin);
      return NextResponse.json({ ok: true, sub: (await dbSubscription(userId!)) ?? sub, redirect });
    } catch (e) {
      console.error("stripe manage", e);
      return NextResponse.json({ ok: false, message: "ระบบชำระเงินขัดข้อง ลองใหม่อีกครั้ง" }, { status: 502 });
    }
  }
  const next: Subscription = { ...sub };
  if (action === "cancel") next.cancelAtPeriodEnd = true;
  else if (action === "resume") next.cancelAtPeriodEnd = false;
  else if (action === "switch") next.nextPlan = sub.plan === "pro_yearly" ? "pro_monthly" : "pro_yearly";
  else if (action === "unswitch") delete next.nextPlan;
  else if (action === "method") {
    // Real: attach a new PaymentMethod (SetupIntent) or switch collection_method on the Stripe subscription.
    if (body.method === "promptpay") {
      next.collection = "invoice";
      delete next.card;
    } else {
      const r = mockCheckout({ plan: sub.plan, method: "card", email: sub.email ?? "ton@example.com", consent: true, trialUsed: true, card: body.card }, sub.userId);
      if (!r.ok) return NextResponse.json(r, { status: r.code === "card_declined" ? 402 : 400 });
      next.collection = "auto";
      next.card = r.sub.card;
    }
  }
  else return NextResponse.json({ ok: false, message: "unknown action" }, { status: 400 });
  if (supabaseEnabled()) {
    const { saveSub } = await import("@/lib/server/billing");
    await saveSub(next);
    return NextResponse.json({ ok: true, sub: next });
  }
  const res = NextResponse.json({ ok: true, sub: next });
  writeSub(res, next, isProActive(next));
  return res;
}
