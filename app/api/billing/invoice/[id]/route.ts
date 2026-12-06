import { NextResponse, type NextRequest } from "next/server";
import { addPeriod, invoiceNo, nextBillingDate } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { supabaseEnabled } from "@/lib/supabase/env";
import { writeSub } from "../../_util";

/** Seconds after the QR is shown before the mock bank "pays" it. */
const MOCK_PAY_AFTER = 10;

/**
 * GET /api/billing/invoice/[id]?since=<ms> — the PromptPay page polls this.
 * Real: read the invoice's PaymentIntent status (or subscribe via Supabase
 * realtime to a row the `invoice.paid` webhook updates). The mock marks the
 * invoice paid MOCK_PAY_AFTER seconds after the QR appeared.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let userId: string | undefined;
  if (supabaseEnabled()) {
    const { authUser } = await import("@/lib/server/user");
    userId = (await authUser())?.id;
    if (!userId) return NextResponse.json({ status: "not_found" }, { status: 401 });
  }
  const sub = await getSubscription(userId);
  if (!sub || invoiceNo(sub) !== id) return NextResponse.json({ status: "not_found" }, { status: 404 });
  const since = Number(req.nextUrl.searchParams.get("since")) || Date.now();
  if (Date.now() - since < MOCK_PAY_AFTER * 1000) return NextResponse.json({ status: "open" });
  // Paying ahead (during the trial) starts the paid period when the trial ends.
  const now = new Date();
  const due = new Date(nextBillingDate(sub));
  const start = sub.status !== "pending" && due > now ? due : now;
  const plan = sub.nextPlan ?? sub.plan;
  const paid = { ...sub, plan, nextPlan: undefined, status: "active" as const, trialEndsAt: undefined, currentPeriodEnd: addPeriod(start, plan).toISOString() };
  if (supabaseEnabled()) {
    // Only the mock provider pays itself; real PromptPay invoices are settled by Stripe's webhook.
    if (!sub.storeRef.startsWith("mock:")) return NextResponse.json({ status: "open" });
    const { saveSub, openInvoice, markInvoicePaid } = await import("@/lib/server/billing");
    await openInvoice(sub);
    await saveSub(paid);
    await markInvoicePaid(sub.userId, id, `mock:${Date.now()}`);
    return NextResponse.json({ status: "paid", email: sub.email });
  }
  const res = NextResponse.json({ status: "paid", email: sub.email });
  writeSub(res, paid, true);
  return res;
}
