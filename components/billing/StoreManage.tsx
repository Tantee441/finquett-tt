"use client";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { nextBillingDate, PLAN_NAME, PLAN_PER, PRICE, thaiDate, type Subscription } from "@/lib/api/billing";

/** Official subscription-management pages of each store. */
const MANAGE_URL = {
  app_store: "https://apps.apple.com/account/subscriptions",
  play_store: "https://play.google.com/store/account/subscriptions",
} as const;

const card: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, padding: "16px 18px", borderRadius: 20, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", color: "#0F1B33", textDecoration: "none", font: "inherit", textAlign: "left", width: "100%", boxSizing: "border-box", cursor: "pointer" };

/**
 * Future App Store / Google Play subscribers only. Pro is bought and cancelled
 * on the Finquett website today, so this screen is not the current path.
 */
export function StoreManage({ sub }: { sub: Subscription }) {
  const android = sub.store === "play_store";
  const store = android ? "Google Play" : "App Store";
  const [note, setNote] = useState("");
  const trial = sub.status === "trialing";
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, maxWidth: 620 }}>
      <p style={{ margin: 0, padding: "14px 16px", borderRadius: 16, background: "rgba(232,123,53,.12)", fontSize: 14, lineHeight: 1.7, color: "#8A4113" }}>
        หน้านี้ใช้เฉพาะเมื่อในอนาคตมีการสมัคร Pro ผ่าน App Store หรือ Google Play ตอนนี้การสมัครและยกเลิกทำที่หน้าบัญชีบนเว็บ Finquett
      </p>
      <section style={{ padding: 22, borderRadius: 26, background: "radial-gradient(60% 70% at 100% 0%, rgba(232,123,53,.35), transparent 70%), linear-gradient(150deg, #2C4A8F, #0B1A38)", color: "#FFFFFF", display: "flex", flexDirection: "column", gap: 4 }}>
        <span style={{ fontSize: 13, color: "#C9D4EC" }}>แพ็กเกจปัจจุบัน</span>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 28 }}>Pro {PLAN_NAME[sub.plan]}</h2>
        <span style={{ fontSize: 14, color: "#E3E9F6" }}>
          {trial ? `ทดลองฟรีถึง ${thaiDate(nextBillingDate(sub))} จากนั้น ฿${PRICE[sub.plan]}/${PLAN_PER[sub.plan].replace("บาท/", "")}` : `ต่ออายุ ${thaiDate(sub.currentPeriodEnd)}`}
        </span>
        <span style={{ alignSelf: "flex-start", marginTop: 10, height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(255,255,255,.14)", fontSize: 12, fontWeight: 700, lineHeight: "28px" }}>ชำระผ่าน {store}</span>
      </section>
      <a href={MANAGE_URL[android ? "play_store" : "app_store"]} target="_blank" rel="noopener noreferrer" style={card}>
        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
          <b style={{ fontSize: 15 }}>จัดการการสมัครสมาชิก</b>
          <span style={{ fontSize: 13, color: "#6B768C" }}>เฉพาะผู้สมัครผ่าน {store} ในอนาคต ตอนนี้ยกเลิกที่หน้าบัญชีบนเว็บ Finquett</span>
        </span>
        <ExternalLink size={20} color="#233C78" aria-hidden="true" />
        <span className="sr-only">(เปิดในแท็บใหม่)</span>
      </a>
      <button type="button" style={card} onClick={() => setNote(`ตรวจสอบกับ ${store} แล้ว สิทธิ์ Pro ของบัญชีนี้เป็นปัจจุบัน`)}>
        <b style={{ flex: 1, fontSize: 15 }}>กู้คืนการซื้อ</b>
        <span style={{ fontSize: 13, color: "#6B768C" }}>เปลี่ยนเครื่องหรือติดตั้งใหม่</span>
      </button>
      <p role="status" style={{ margin: 0, fontSize: 13, color: "#1E7A4C" }}>{note}</p>
      <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "#4A5468" }}>
        ถ้าในอนาคตสมัครผ่าน {store} การเปลี่ยนรอบบิล ยกเลิก หรือขอคืนเงินทำในร้านค้านั้น ตอนนี้ทำที่หน้าบัญชีบนเว็บ Finquett หลังยกเลิก ยังใช้ Pro ได้จนจบรอบที่จ่ายแล้ว
      </p>
      <div style={{ padding: "16px 18px", borderRadius: 20, background: "rgba(35,60,120,.06)", fontSize: 14, lineHeight: 1.7, color: "#33405A" }}>
        <b style={{ color: "#0F1B33" }}>สมัครผ่านเว็บ?</b> ถ้าสมัคร Pro ที่ FINQUETT เว็บด้วยบัตรหรือ PromptPay ให้จัดการที่เว็บ เมนูโปรไฟล์ &gt; การชำระเงินและแพ็กเกจ สิทธิ์ Pro ใช้ได้ทุกเครื่องด้วยบัญชีเดียวกัน
      </div>
    </div>
  );
}
