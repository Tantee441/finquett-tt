import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { isProActive, planFromParam, trialWindow } from "@/lib/api/billing";
import { getSubscription, trialUsed } from "@/lib/billing-server";
import { CoPage, CoTop } from "@/components/billing/CoTop";
import { CheckoutForm } from "@/components/billing/CheckoutForm";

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
          account={`${session.nickname} (081 234 5678)`}
          email={sub?.email ?? "ton@example.com"}
          plan={planFromParam(q.plan)}
          method={q.method === "promptpay" ? "promptpay" : "card"}
          trialUsed={await trialUsed()}
          today={start.toISOString()}
          trialEnd={end.toISOString()}
          declinedDemo={q.demo === "declined"}
        />
      </main>
    </CoPage>
  );
}
