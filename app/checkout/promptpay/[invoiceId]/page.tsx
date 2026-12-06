import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/session";
import { addDays, addPeriod, baht, invoiceNo, nextBillingDate, PLAN_NAME, PRICE, thaiDate, thaiRange } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { CoPage, CoTop } from "@/components/billing/CoTop";
import { PayQR } from "@/components/billing/PayQR";

export const metadata: Metadata = { title: "สแกนจ่ายด้วย PromptPay" };

/** PromptPay invoice (HANDOFF §13.1, design/source/DPayQR). Reached from the invoice email / in-app notification. */
export default async function Page({ params }: { params: Promise<{ invoiceId: string }> }) {
  const { invoiceId } = await params;
  const session = await requireSession();
  const sub = await getSubscription(session.userId);
  const found = sub && invoiceNo(sub) === decodeURIComponent(invoiceId);
  if (!sub || !found)
    return (
      <CoPage>
        <CoTop back="/profile/billing" label="การชำระเงินและแพ็กเกจ" />
        <main id="main" className="fq-co-solo">
          <section className="fq-co-card" style={{ textAlign: "center", display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 24 }}>ไม่พบใบแจ้งหนี้นี้</h1>
            <p style={{ margin: 0, color: "#4A5468", lineHeight: 1.7 }}>ใบแจ้งหนี้อาจชำระแล้วหรือถูกยกเลิก ดูรายการล่าสุดได้ที่หน้าการชำระเงิน</p>
            <Link href="/profile/billing" className="fa-btn primary">ไปที่การชำระเงินและแพ็กเกจ</Link>
          </section>
        </main>
      </CoPage>
    );
  const plan = sub.nextPlan ?? sub.plan;
  const due = sub.status === "pending" ? sub.startedAt : nextBillingDate(sub);
  const amount = baht(PRICE[plan]);
  return (
    <CoPage>
      <CoTop back="/profile/billing" label="การชำระเงินและแพ็กเกจ" />
      <main id="main" className="fq-co-solo">
        <section className="fq-co-card" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center", padding: 32 }}>
          <span style={{ fontSize: 13, color: "#6B768C" }}>
            ใบแจ้งหนี้ {invoiceNo(sub)}, ครบกำหนด {thaiDate(due)}
          </span>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>สแกนจ่ายด้วย PromptPay</h1>
          <b style={{ fontFamily: "var(--font-display)", fontSize: 40, lineHeight: 1.1, fontVariantNumeric: "tabular-nums" }}>
            {amount} <span style={{ fontSize: 20 }}>บาท</span>
          </b>
          <span style={{ fontSize: 14, color: "#5B6476" }}>
            FINQUETT Pro {PLAN_NAME[plan]}, {thaiRange(due, addDays(addPeriod(due, plan), -1))}
          </span>
          <PayQR invoiceId={invoiceNo(sub)} amount={amount} email={sub.email} />
        </section>
        <p style={{ margin: "16px 0 0", fontSize: 13, lineHeight: 1.6, color: "#6B768C", textAlign: "center" }}>หน้านี้อัปเดตเองเมื่อชำระเสร็จ ไม่ต้องรีเฟรช ถ้า QR หมดอายุ กดสร้าง QR ใหม่ได้ ยอดเงินไม่เปลี่ยน</p>
      </main>
    </CoPage>
  );
}
