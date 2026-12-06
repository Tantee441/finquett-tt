import { NextResponse, type NextRequest } from "next/server";
import { isProActive, mockCheckout } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { writeSub } from "../_util";

/**
 * POST /api/billing/manage {action}: cancel | resume | switch | unswitch | method.
 * Real: Stripe `cancel_at_period_end`, or a subscription schedule for the
 * billing-cycle change at the next renewal. Pro is bought and cancelled on the
 * Finquett website today. A non-Stripe subscription is not a current sales path.
 */
export async function POST(req: NextRequest) {
  const sub = await getSubscription();
  if (!sub) return NextResponse.json({ ok: false, message: "ไม่มีแพ็กเกจ Pro" }, { status: 404 });
  if (sub.store !== "stripe") return NextResponse.json({ ok: false, message: "ตอนนี้ยกเลิกได้ที่หน้าบัญชีบนเว็บ Finquett" }, { status: 409 });
  const body = (await req.json().catch(() => ({}))) as { action?: string; method?: string; card?: { number: string; exp: string; cvc: string; name: string } };
  const { action } = body;
  const next = { ...sub };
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
  const res = NextResponse.json({ ok: true, sub: next });
  writeSub(res, next, isProActive(next));
  return res;
}
