import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { isProActive, planFromParam, trialWindow } from "@/lib/api/billing";
import { getSubscription, trialUsed } from "@/lib/billing-server";
import { CoPage, CoTop } from "@/components/billing/CoTop";
import { CheckoutForm } from "@/components/billing/CheckoutForm";
import { supabaseEnabled } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "ชำระเงิน" };

/** Web checkout (HANDOFF §13.1, design/source/DCheckout). One subscription per account: Pro users go to billing. */
export default async function Page({ searchParams }: { searchParams: Promise<{ plan?: string; method?: string; demo?: string }> }) {
  const session = await requireSession();
  const sub = await getSubscription(session.userId);
  if (isProActive(sub)) redirect("/profile/billing");
  const q = await searchParams;
  const { start, end } = trialWindow();
  return (
    <CoPage>
      <CoTop back="/pro" label="กลับไปเลือกแพ็กเกจ" />
      <main id="main">
        <CheckoutForm
          account={`${session.nickname} (${session.phone ? session.phone.replace(/^\+?66/, "0") : session.email ?? "081 234 5678"})`}
          email={sub?.email ?? session.email ?? (supabaseEnabled() ? "" : "ton@example.com")}
          plan={planFromParam(q.plan)}
          method={q.method === "promptpay" ? "promptpay" : "card"}
          trialUsed={await trialUsed()}
          today={start.toISOString()}
          trialEnd={end.toISOString()}
          declinedDemo={q.demo === "declined"}
          hostedCard={supabaseEnabled() && !!process.env.STRIPE_SECRET_KEY}
        />
      </main>
    </CoPage>
  );
}
