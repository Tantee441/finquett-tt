import { NextResponse, type NextRequest } from "next/server";
import { isProActive, mockCheckout, planFromParam, type CheckoutInput } from "@/lib/api/billing";
import { getSubscription, trialUsed } from "@/lib/billing-server";
import { supabaseEnabled } from "@/lib/supabase/env";
import { writeSub } from "../_util";

/**
 * POST /api/billing/checkout
 * Supabase + STRIPE_SECRET_KEY: Stripe Checkout (card) or a PromptPay invoice subscription; the webhook grants Pro.
 * Supabase without Stripe: the mock provider, stored in `subscriptions` / `invoices` so the flow runs end to end.
 * No Supabase: the original cookie mock.
 */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Partial<CheckoutInput>;
  if (supabaseEnabled()) return dbCheckout(req, body);

  if (req.cookies.get("fq_session")?.value !== "1") return NextResponse.json({ ok: false, message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  const current = await getSubscription();
  if (isProActive(current)) return NextResponse.json({ ok: false, code: "exists", message: "บัญชีนี้เป็น Pro อยู่แล้ว" }, { status: 409 });
  const input = toInput(body, await trialUsed());
  const r = mockCheckout(input, "u_demo");
  if (!r.ok) return NextResponse.json(r, { status: r.code === "card_declined" ? 402 : 400 });
  const redirect = r.invoiceId ? `/checkout/promptpay/${r.invoiceId}` : "/checkout/success";
  const res = NextResponse.json({ ok: true, redirect });
  writeSub(res, r.sub, r.sub.status !== "pending");
  return res;
}

function toInput(body: Partial<CheckoutInput>, used: boolean): CheckoutInput {
  return {
    plan: planFromParam(body.plan),
    method: body.method === "promptpay" ? "promptpay" : "card",
    email: String(body.email ?? "").trim(),
    consent: body.consent === true,
    trialUsed: used,
    card: body.card,
    tax: body.tax ?? null,
  };
}

async function dbCheckout(req: NextRequest, body: Partial<CheckoutInput>) {
  const { authUser } = await import("@/lib/server/user");
  const billing = await import("@/lib/server/billing");
  const user = await authUser();
  if (!user) return NextResponse.json({ ok: false, message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  if (isProActive(await billing.dbSubscription(user.id))) return NextResponse.json({ ok: false, code: "exists", message: "บัญชีนี้เป็น Pro อยู่แล้ว" }, { status: 409 });
  const input = toInput(body, await billing.dbTrialUsed(user.id));
  const tax = input.tax ? { ...input.tax, userId: user.id } : null;

  if (billing.stripeEnabled()) {
    // Card details are entered on Stripe's page, so validate only email / consent / tax here.
    const v = mockCheckout({ ...input, method: "promptpay", card: undefined }, user.id);
    if (!v.ok) return NextResponse.json(v, { status: 400 });
    const { getSettings } = await import("@/lib/server/settings");
    const { startCheckout } = await import("@/lib/server/stripe");
    try {
      const trialDays = input.trialUsed ? null : (await getSettings()).prices.trialDays || null;
      const redirect = await startCheckout({ userId: user.id, email: input.email, plan: input.plan, method: input.method, trialDays, origin: new URL(req.url).origin });
      await billing.saveTax(user.id, tax);
      if (trialDays) await (await import("@/lib/supabase/server")).db().from("profiles").update({ trial_used: true }).eq("id", user.id);
      return NextResponse.json({ ok: true, redirect, external: /^https?:/.test(redirect) });
    } catch (e) {
      console.error("stripe checkout", e);
      return NextResponse.json({ ok: false, message: "ระบบชำระเงินขัดข้อง ลองใหม่อีกครั้ง ยังไม่มีการตัดเงิน" }, { status: 502 });
    }
  }

  const r = mockCheckout(input, user.id);
  if (!r.ok) return NextResponse.json(r, { status: r.code === "card_declined" ? 402 : 400 });
  const sub = { ...r.sub, storeRef: `mock:${r.sub.id}` };
  await billing.saveSub(sub);
  await billing.saveTax(user.id, tax);
  if (sub.status === "active") await billing.recordCharge(sub, "card");
  if (r.invoiceId) await billing.openInvoice(sub);
  return NextResponse.json({ ok: true, redirect: r.invoiceId ? `/checkout/promptpay/${r.invoiceId}` : "/checkout/success" });
}
