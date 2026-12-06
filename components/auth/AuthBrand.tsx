import Link from "next/link";
import { Check } from "lucide-react";
import { LogoMark } from "@/components/landing/LogoMark";

function Head() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, width: "100%" }}>
      <Link className="fq-ab-brand" href="/" aria-label="FINQUETT หน้าแรก">
        <LogoMark size={36} tone="reverse" />
        <span className="fq-ab-word">
          FINQUE<span style={{ color: "#E87B35" }}>TT</span>
        </span>
      </Link>
      <span className="fq-ab-tag">Think Beyond Finance</span>
    </div>
  );
}

function Foot() {
  return (
    <div className="fq-ab-foot">
      <span>Think Beyond Finance</span>
      <span>© 2026 FINQUETT</span>
    </div>
  );
}

/** Left brand panel of the split auth layout (web.css .fq-ab). */
export function AuthBrand({ children }: { children: React.ReactNode }) {
  return (
    <aside className="fq-ab">
      <Head />
      <div className="fq-ab-mid">{children}</div>
      <Foot />
    </aside>
  );
}

const STEPS = [
  { t: "ชื่อและรูปโปรไฟล์", d: "ใช้ทักทายคุณในแอป" },
  { t: "วันเกิด", d: "ปรับข่าวให้เหมาะกับช่วงชีวิต" },
  { t: "หัวข้อที่สนใจ", d: "เลือก 3 จาก 46 หัวข้อ" },
];

/** Signup checklist: done = orange check, current = white ring, future = outline. */
export function SignupBrand({ step }: { step: 1 | 2 | 3 }) {
  return (
    <AuthBrand>
      <h2>
        อีก 3 ขั้น
        <br />
        ก็เริ่มอ่านได้
      </h2>
      <p className="fq-ab-lead">ใช้เวลาไม่ถึง 1 นาที ข้อมูลทั้งหมดแก้ไขได้ภายหลังที่โปรไฟล์</p>
      <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 22 }}>
        {STEPS.map((s, i) => {
          const n = i + 1;
          const state = n < step ? "done" : n === step ? "current" : "todo";
          const circle: React.CSSProperties = { flex: "none", width: 36, height: 36, borderRadius: 999, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" };
          return (
            <li key={s.t} style={{ display: "flex", gap: 14, alignItems: "center" }} aria-current={state === "current" ? "step" : undefined}>
              {state === "done" ? (
                <span style={{ ...circle, background: "#E87B35", color: "#0B1A38" }}>
                  <Check size={18} strokeWidth={2.6} aria-label="เสร็จแล้ว" />
                </span>
              ) : state === "current" ? (
                <span style={{ ...circle, background: "#FFFFFF", color: "#233C78", boxShadow: "0 0 0 6px rgba(255,255,255,.15)" }}>{n}</span>
              ) : (
                <span style={{ ...circle, border: "1.5px solid rgba(255,255,255,.35)", color: "#9FB0D2" }}>{n}</span>
              )}
              <span style={{ display: "flex", flexDirection: "column", color: state === "done" ? "#C9D4EC" : state === "current" ? "#FFFFFF" : "#9FB0D2" }}>
                <b style={{ fontSize: 17 }}>{s.t}</b>
                <span style={{ fontSize: 14, opacity: 0.85 }}>{s.d}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </AuthBrand>
  );
}
