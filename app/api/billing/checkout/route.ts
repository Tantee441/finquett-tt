import { NextResponse, type NextRequest } from "next/server";
import { isProActive, mockCheckout, planFromParam, type CheckoutInput } from "@/lib/api/billing";
import { getSubscription, trialUsed } from "@/lib/billing-server";
import { writeSub } from "../_util";

/**
 * POST /api/billing/checkout — mock of creating the Stripe subscription.
 * Real: confirm the SetupIntent from the Payment Element (card) or create a
 * `send_invoice` subscription (PromptPay); Pro is granted by the webhook.
 */
export async function POST(req: NextRequest) {
  if (req.cookies.get("fq_session")?.value !== "1") return NextResponse.json({ ok: false, message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  const current = await getSubscription();
  if (isProActive(current)) return NextResponse.json({ ok: false, code: "exists", message: "บัญชีนี้เป็น Pro อยู่แล้ว" }, { status: 409 });

  const body = (await req.json().catch(() => ({}))) as Partial<CheckoutInput>;
  const input: CheckoutInput = {
    plan: planFromParam(body.plan),
    method: body.method === "promptpay" ? "promptpay" : "card",
    email: String(body.email ?? "").trim(),
    consent: body.consent === true,
    trialUsed: await trialUsed(),
    card: body.card,
    tax: body.tax ?? null,
  };
  const r = mockCheckout(input, "u_demo");
  if (!r.ok) return NextResponse.json(r, { status: r.code === "card_declined" ? 402 : 400 });

  const redirect = r.invoiceId ? `/checkout/promptpay/${r.invoiceId}` : "/checkout/success";
  const res = NextResponse.json({ ok: true, redirect });
  writeSub(res, r.sub, r.sub.status !== "pending");
  return res;
}
