"use client";
import Link from "next/link";
import { useState } from "react";

const PLANS = [
  { k: "year", t: "รายปี", sub: "เฉลี่ยเดือนละ 66 บาท", price: "790", per: "บาท/ปี", badge: "ประหยัด 33%", after: "ฟรี 15 วัน จากนั้น 790 บาทต่อปี" },
  { k: "month", t: "รายเดือน", sub: "ยกเลิกได้ทุกเมื่อ", price: "99", per: "บาท/เดือน", badge: "", after: "ฟรี 15 วัน จากนั้น 99 บาทต่อเดือน" },
] as const;

const linkSt: React.CSSProperties = { color: "#233C78", fontWeight: 600, background: "none", border: 0, padding: 0, font: "inherit", textDecoration: "underline", cursor: "pointer" };

/** Web paywall CTA → /checkout (HANDOFF §13.1). After a used trial the button reads "สมัคร Pro" (§13.3). */
export function PlanPicker({ trialUsed = false }: { trialUsed?: boolean }) {
  const [sel, setSel] = useState<"year" | "month">("year");
  const cur = PLANS.find((p) => p.k === sel)!;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h2 id="pick-plan" style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 700 }}>เลือกแพ็กเกจ</h2>
      <div role="radiogroup" aria-labelledby="pick-plan" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {PLANS.map((p) => {
          const on = p.k === sel;
          return (
            <button key={p.k} type="button" role="radio" aria-checked={on} onClick={() => setSel(p.k)} style={{ display: "flex", alignItems: "center", gap: 16, width: "100%", padding: 20, borderRadius: 24, font: "inherit", color: "#0F1B33", cursor: "pointer", background: "#FFFFFF", boxSizing: "border-box", border: on ? "2px solid #233C78" : "2px solid rgba(15,27,51,.08)", boxShadow: on ? "0 14px 30px rgba(35,60,120,.14)" : undefined }}>
              <span style={{ flex: "none", width: 24, height: 24, borderRadius: 999, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${on ? "#233C78" : "#C3CAD6"}` }}>
                <span style={{ width: 12, height: 12, borderRadius: 999, background: on ? "#233C78" : "transparent" }} />
              </span>
              <span style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, textAlign: "left" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <b style={{ fontSize: 18 }}>{p.t}</b>
                  {p.badge && <span style={{ height: 24, padding: "0 10px", borderRadius: 999, background: "rgba(232,123,53,.16)", color: "#B4561A", fontSize: 12, fontWeight: 800, lineHeight: "24px" }}>{p.badge}</span>}
                </span>
                <span style={{ fontSize: 14, color: "#6B768C" }}>{p.sub}</span>
              </span>
              <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <b style={{ fontFamily: "var(--font-display)", fontSize: 30, fontVariantNumeric: "tabular-nums" }}>{p.price}</b>
                <span style={{ fontSize: 13, color: "#6B768C" }}>{p.per}</span>
              </span>
            </button>
          );
        })}
      </div>
      <Link href={`/checkout?plan=${sel}`} className="fa-btn accent block" style={{ marginTop: 6, height: 58, fontSize: 17 }}>{trialUsed ? "สมัคร Pro" : "เริ่มทดลองฟรี 15 วัน"}</Link>
      <p style={{ margin: 0, fontSize: 14, color: "#33405A", textAlign: "center" }}>{trialUsed ? cur.after.replace(/^ฟรี 15 วัน จากนั้น /, "") : cur.after}</p>
      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.6, color: "#6B768C", textAlign: "center" }}>ชำระด้วยบัตรหรือ PromptPay ผ่าน Stripe ต่ออายุอัตโนมัติ ยกเลิกได้ทุกเมื่อที่ โปรไฟล์ &gt; การชำระเงินและแพ็กเกจ</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 18, fontSize: 13 }}>
        <Link href="/terms" style={linkSt}>ข้อกำหนดการใช้งาน</Link>
        <Link href="/privacy" style={linkSt}>ความเป็นส่วนตัว</Link>
        <Link href="/refund" style={linkSt}>การคืนเงิน</Link>
      </div>
    </section>
  );
}
