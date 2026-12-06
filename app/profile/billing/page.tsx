import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/session";
import { isProActive } from "@/lib/api/billing";
import { getInvoices, getSubscription } from "@/lib/billing-server";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { BillingClient } from "@/components/billing/BillingClient";
import { StoreManage } from "@/components/billing/StoreManage";

export const metadata: Metadata = { title: "การชำระเงินและแพ็กเกจ" };

/** HANDOFF §13.1 `/profile/billing`: web = DBilling, store subscriptions = PProManage. */
export default async function Page({ searchParams }: { searchParams: Promise<{ change?: string }> }) {
  const session = await requireSession();
  const sub = await getSubscription(session.userId);
  const { change } = await searchParams;
  const store = sub && sub.store !== "stripe";
  return (
    <AppShell session={session} active="profile" mobileSame>
      <BackHeader href="/profile" title={store ? "การสมัครสมาชิก" : "การชำระเงินและแพ็กเกจ"} lead={store ? undefined : "จัดการแพ็กเกจ วิธีชำระเงิน และใบเสร็จ"} />
      {sub && isProActive(sub) ? (
        store ? (
          <StoreManage sub={sub} />
        ) : (
          <BillingClient initial={sub} nickname={session.nickname} openChange={change === "card"} history={await getInvoices(sub)} />
        )
      ) : (
        <section style={{ maxWidth: 620, padding: 24, borderRadius: 26, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 12 }}>
          <span style={{ fontSize: 13, color: "#5B6476" }}>แพ็กเกจปัจจุบัน</span>
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 26 }}>Free forever</h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "#4A5468" }}>ยังไม่มีการสมัครแบบชำระเงิน อัปเกรดเป็น Pro เพื่อดูการวิเคราะห์ ข่าวสำคัญแบบเรียลไทม์ และหัวข้อไม่จำกัด</p>
          <Link href="/pro" className="fa-btn accent" style={{ alignSelf: "flex-start" }}>ดูแพ็กเกจ Pro</Link>
        </section>
      )}
    </AppShell>
  );
}
