import { ShieldCheck } from "lucide-react";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";
import type { Importance } from "@/lib/api/types";
import { AuthBrand } from "./AuthBrand";

const SAMPLE: { i: Importance; cat: string; t: string }[] = [
  { i: 3, cat: "Central Banking", t: "Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม" },
  { i: 2, cat: "Stock Market", t: "หุ้นไทยฟื้นช่วงบ่าย กลุ่มธนาคารนำตลาด" },
  { i: 1, cat: "Taxation", t: "สรรพากรเตือนยื่นภาษีครึ่งปีภายในสิ้นเดือน" },
];

const STATS = [
  ["06:00, 18:00", "อัปเดตวันละ 2 รอบ"],
  ["46", "หัวข้อให้เลือก"],
  ["ทุกข่าว", "มีลิงก์ต้นฉบับ"],
];

export function LoginBrand() {
  return (
    <AuthBrand>
      <h2>
        ข่าวการเงินที่ต้องรู้
        <br />
        สรุปให้ใน 3 นาที
      </h2>
      <p className="fq-ab-lead">AI คัดข่าวจากแหล่งข่าวทั่วโลก หัวข้อละไม่เกิน 5 ข่าวต่อรอบ พร้อมบอกว่าข่าวไหนสำคัญ</p>
      <div className="fq-ab-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#C9D4EC" }}>
          <b style={{ color: "#FFFFFF" }}>ข่าวรอบ 18:00</b>
          <span>อ่านจบใน 3 นาที</span>
        </span>
        {SAMPLE.map((n) => (
          <div key={n.t} style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 14px", borderRadius: 16, background: "#FFFFFF", color: "#0F1B33" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ImportanceBadge level={n.i} size="md" short />
              <span style={{ fontSize: 12, color: "#6B768C" }}>{n.cat}</span>
            </span>
            <b style={{ fontSize: 15, lineHeight: 1.4 }}>{n.t}</b>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 28 }}>
        {STATS.map(([v, k]) => (
          <span key={k} style={{ display: "flex", flexDirection: "column" }}>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>{v}</b>
            <span style={{ fontSize: 13, color: "#9FB0D2" }}>{k}</span>
          </span>
        ))}
      </div>
    </AuthBrand>
  );
}

export function OtpBrand() {
  return (
    <AuthBrand>
      <h2>ยืนยันว่าเป็นคุณ</h2>
      <p className="fq-ab-lead">รหัสใช้ได้ครั้งเดียวภายใน 5 นาที อย่าบอกรหัสนี้กับใคร ทีม FINQUETT จะไม่ขอรหัสจากคุณ</p>
      <div className="fq-ab-card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ flex: "none", width: 56, height: 56, borderRadius: 18, background: "rgba(232,123,53,.2)", color: "#FFB27F", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShieldCheck size={26} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span style={{ fontSize: 15, lineHeight: 1.6, color: "#E3E9F6" }}>ข้อมูลส่วนตัวเก็บตาม PDPA ขอดู แก้ไข หรือลบได้ทุกเมื่อจากหน้าโปรไฟล์</span>
      </div>
    </AuthBrand>
  );
}
