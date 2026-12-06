import type { Metadata } from "next";
import { Bell, Check } from "lucide-react";
import { LogoMark } from "@/components/landing/LogoMark";
import { CenterTop } from "@/components/onboarding/CenterTop";
import { PermissionActions } from "@/components/onboarding/PermissionActions";

export const metadata: Metadata = { title: "เปิดการแจ้งเตือน" };

const CARDS = [
  { at: "06:00", t: "ข่าวรอบเช้ามาแล้ว", d: "15 ข่าว สำคัญมาก 2 ข่าว", back: false },
  { at: "18:00", t: "ข่าวรอบเย็นมาแล้ว", d: "ตลาดหุ้นไทยฟื้นช่วงบ่าย", back: true },
];

export default function Page() {
  return (
    <main className="fq-center" id="main">
      <div className="fq-glow-a" aria-hidden="true" />
      <div className="fq-glow-b" aria-hidden="true" />
      <CenterTop skip="/" />
      <div className="fq-tour">
        <div className="fq-tour-vis" aria-hidden="true">
          <div style={{ width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: 72, fontWeight: 600, color: "#FFFFFF", lineHeight: 1 }}>06:00</span>
            <span style={{ fontSize: 15, color: "#C9D4EC", marginBottom: 18 }}>เสาร์ 5 ธันวาคม</span>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
              {CARDS.map((c) => (
                <div key={c.at} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: 14, borderRadius: 20, background: "rgba(255,255,255,.88)", backdropFilter: "blur(12px)", boxShadow: "0 14px 30px rgba(0,0,0,.25)", color: "#0F1B33", ...(c.back ? { transform: "scale(.95)", opacity: 0.85 } : {}) }}>
                  <span style={{ flex: "none", width: 36, height: 36, borderRadius: 10, background: "#FFFFFF", boxShadow: "0 0 0 1px rgba(15,27,51,.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <LogoMark size={26} />
                  </span>
                  <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#6B768C" }}>
                      <b style={{ color: "#233C78" }}>FINQUETT</b>
                      {c.at}
                    </span>
                    <b style={{ fontSize: 15 }}>{c.t}</b>
                    <span style={{ fontSize: 13, color: "#4A5468" }}>{c.d}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="fq-tour-tx">
          <span className="fq-desk" style={{ width: 56, height: 56, borderRadius: 18, background: "rgba(232,123,53,.14)", color: "#B4561A", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bell size={26} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <h1>ไม่พลาดข่าวรอบ 06:00 และ 18:00</h1>
          <p>เปิดการแจ้งเตือน แล้วเราจะบอกเมื่อข่าวรอบใหม่พร้อม วันละ 2 ครั้ง ไม่ส่งถี่ ปรับได้ทุกเมื่อในโปรไฟล์</p>
          <ul className="fq-desk" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10, fontSize: 15, color: "#33405A" }}>
            {["ข่าวรอบเช้าและรอบเย็น", "ข่าวสำคัญมากแบบเรียลไทม์ (Pro)", "Finance Wrap ทุกวันอาทิตย์"].map((t) => (
              <li key={t} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Check size={18} strokeWidth={2.4} color="#1E7A4C" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
          <PermissionActions />
          <p className="fq-desk" style={{ fontSize: 13, color: "#6B768C" }}>บนเว็บ เบราว์เซอร์จะถามสิทธิ์อีกครั้งหลังกดเปิด</p>
        </div>
      </div>
    </main>
  );
}
