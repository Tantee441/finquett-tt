import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/session";
import { nextBillingDate, PLAN_NAME, thaiDate, trialWindow } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { CoPage, CrownTile } from "@/components/billing/CoTop";

export const metadata: Metadata = { title: "ยินดีต้อนรับสู่ FINQUETT Pro" };

const row: React.CSSProperties = { display: "flex", justifyContent: "space-between", gap: 12 };

/** Shown after a web Pro trial starts. Cancellation is on the Finquett account page. */
export default async function Page() {
  const session = await requireSession();
  const sub = await getSubscription(session.userId);
  const until = sub ? nextBillingDate(sub) : trialWindow().end.toISOString();
  return (
    <CoPage>
      <main id="main" className="fq-co-solo" style={{ paddingTop: 72, maxWidth: 460 }}>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center" }}>
          <CrownTile size={84} radius={26} icon={40} />
          <h1 style={{ margin: "10px 0 0", fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1.3, fontWeight: 700 }}>
            ยินดีต้อนรับสู่
            <br />
            FINQUETT Pro
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: "#4A5468" }}>ปลดล็อกการวิเคราะห์ ข่าวสำคัญแบบเรียลไทม์ และหัวข้อไม่จำกัดแล้ว</p>
          <dl style={{ width: "100%", margin: "8px 0 0", padding: "16px 18px", borderRadius: 20, background: "#FFFFFF", boxShadow: "0 6px 18px rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 12, fontSize: 14, textAlign: "left", boxSizing: "border-box" }}>
            <div style={row}>
              <dt style={{ color: "#5B6476" }}>แพ็กเกจ</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>Pro {PLAN_NAME[sub?.plan ?? "pro_yearly"]}</dd>
            </div>
            <div style={row}>
              <dt style={{ color: "#5B6476" }}>ทดลองฟรีถึง</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>{thaiDate(until)}</dd>
            </div>
            <div style={row}>
              <dt style={{ color: "#5B6476" }}>ชำระผ่าน</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>เว็บ Finquett</dd>
            </div>
          </dl>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "#6B768C" }}>
            เราจะเตือนก่อนหมดช่วงทดลอง 3 วัน ตอนนี้การสมัคร Pro ทำผ่านเว็บ Finquett ยกเลิกได้ที่หน้าบัญชีบนเว็บ Finquett หากในอนาคตท่านสมัครผ่าน App Store หรือ Google Play การยกเลิกต้องทำผ่านร้านค้านั้นโดยตรง
          </p>
          <Link href="/" className="fa-btn primary block" style={{ width: "100%", marginTop: 6 }}>ไปหน้าแรก</Link>
          <Link href="/profile/topics" className="fa-btn text">เพิ่มหัวข้อที่ติดตาม</Link>
        </div>
      </main>
    </CoPage>
  );
}
