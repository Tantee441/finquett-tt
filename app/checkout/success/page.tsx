import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { nextBillingDate, PLAN_NAME, PLAN_PER, PRICE, thaiDate } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { CoPage, CoTop, CrownTile } from "@/components/billing/CoTop";

export const metadata: Metadata = { title: "ยินดีต้อนรับสู่ FINQUETT Pro" };

const row: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: 12 };

/** design/source/DPaySuccess */
export default async function Page({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const session = await requireSession();
  const { session_id } = await searchParams;
  // Back from Stripe Checkout: sync now rather than wait for the webhook.
  if (session_id && process.env.STRIPE_SECRET_KEY) {
    const { stripe, syncSubscription } = await import("@/lib/server/stripe");
    const cs = await stripe().checkout.sessions.retrieve(session_id, { expand: ["subscription"] }).catch(() => null);
    if (cs?.client_reference_id === session.userId && cs.subscription && typeof cs.subscription === "object") await syncSubscription(cs.subscription);
  }
  const sub = await getSubscription(session.userId);
  if (!sub) redirect("/pro");
  const trial = sub.status === "trialing";
  const method = sub.collection === "invoice" ? "PromptPay (สแกนจ่ายทุกรอบ)" : sub.card ? `${sub.card.brand} ลงท้าย ${sub.card.last4}` : "บัตร";
  return (
    <CoPage>
      <CoTop />
      <main id="main" className="fq-co-solo">
        <section className="fq-co-card" style={{ position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center", padding: "36px 32px" }}>
          <span aria-hidden="true" style={{ position: "absolute", top: -120, left: "50%", width: 360, height: 240, marginLeft: -180, borderRadius: 999, background: "radial-gradient(closest-side, rgba(232,123,53,.28), transparent)" }} />
          <span style={{ position: "relative" }}>
            <CrownTile size={84} radius={26} icon={40} />
          </span>
          <h1 style={{ position: "relative", margin: "8px 0 0", fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1.3, fontWeight: 700 }}>ยินดีต้อนรับสู่ FINQUETT Pro</h1>
          <p style={{ position: "relative", margin: 0, maxWidth: 400, fontSize: 16, lineHeight: 1.7, color: "#4A5468" }}>
            ปลดล็อกการวิเคราะห์ ข่าวสำคัญแบบเรียลไทม์ และติดตามได้ทุกหมวดแล้ว{sub.email ? ` ส่งรายละเอียดไปที่ ${sub.email}` : ""}
          </p>
          <dl style={{ position: "relative", width: "100%", margin: "10px 0 6px", padding: "16px 18px", borderRadius: 20, background: "#F3F6FB", display: "flex", flexDirection: "column", gap: 10, fontSize: 14, textAlign: "left", boxSizing: "border-box" }}>
            <div style={row}>
              <dt style={{ color: "#5B6476" }}>แพ็กเกจ</dt>
              <dd style={{ margin: 0, fontWeight: 700, textAlign: "right" }}>
                Pro {PLAN_NAME[sub.plan]}, {PRICE[sub.plan]} {PLAN_PER[sub.plan]}
              </dd>
            </div>
            <div style={row}>
              <dt style={{ color: "#5B6476" }}>{trial ? "ทดลองใช้ฟรีถึง" : "ใช้ได้ถึง"}</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{thaiDate(nextBillingDate(sub))}</dd>
            </div>
            <div style={row}>
              <dt style={{ color: "#5B6476" }}>วิธีชำระเงิน</dt>
              <dd style={{ margin: 0, fontWeight: 700, textAlign: "right" }}>{method}</dd>
            </div>
          </dl>
          <p style={{ position: "relative", margin: "0 0 6px", fontSize: 13, lineHeight: 1.6, color: "#6B768C" }}>
            {sub.collection === "invoice"
              ? "เราจะส่งใบแจ้งหนี้ให้สแกนจ่ายก่อนครบกำหนด จัดการได้ที่ โปรไฟล์ > การชำระเงินและแพ็กเกจ"
              : "เราจะแจ้งเตือน 3 วันก่อนตัดเงิน ยกเลิกได้ทุกเมื่อที่ โปรไฟล์ > การชำระเงินและแพ็กเกจ"}
          </p>
          <div style={{ position: "relative", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
            <Link href="/" className="fa-btn primary" style={{ minWidth: 180 }}>ไปหน้าแรก</Link>
            <Link href="/profile/topics" className="fa-btn ghost">เพิ่มหมวดที่ติดตาม</Link>
          </div>
        </section>
      </main>
    </CoPage>
  );
}
