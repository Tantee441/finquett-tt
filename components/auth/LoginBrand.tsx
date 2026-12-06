import { ShieldCheck } from "lucide-react";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";
import type { Importance } from "@/lib/api/types";
import { AuthBrand } from "./AuthBrand";
import { getT } from "@/lib/lang-server";

export async function LoginBrand() {
  const t = await getT();
  const SAMPLE: { i: Importance; cat: string; t: string }[] = [
    { i: 3, cat: "Central Banking", t: t("Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม", "Fed signals no rush to cut rates further") },
    { i: 2, cat: "Stock Market", t: t("หุ้นไทยฟื้นช่วงบ่าย กลุ่มธนาคารนำตลาด", "Thai stocks recover in the afternoon, led by banks") },
    { i: 1, cat: "Taxation", t: t("สรรพากรเตือนยื่นภาษีครึ่งปีภายในสิ้นเดือน", "Revenue Department: file half-year tax by month end") },
  ];
  const STATS = [
    ["06:00, 18:00", t("อัปเดตวันละ 2 รอบ", "2 updates a day")],
    ["46", t("หัวข้อให้เลือก", "topics to choose")],
    [t("ทุกข่าว", "Every story"), t("มีลิงก์ต้นฉบับ", "links to its source")],
  ];
  return (
    <AuthBrand>
      <h2>
        {t("ข่าวการเงินที่ต้องรู้", "The finance news you need,")}
        <br />
        {t("สรุปให้ใน 3 นาที", "in 3 minutes")}
      </h2>
      <p className="fq-ab-lead">{t("คัดข่าวการเงินจากทั่วโลก หัวข้อละไม่เกิน 5 ข่าวต่อรอบ พร้อมบอกว่าข่าวไหนสำคัญ", "Finance news from around the world, up to 5 stories per topic per round, labelled by importance.")}</p>
      <div className="fq-ab-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#C9D4EC" }}>
          <b style={{ color: "#FFFFFF" }}>{t("ข่าวรอบ 18:00", "18:00 round")}</b>
          <span>{t("อ่านจบใน 3 นาที", "3-minute read")}</span>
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

export async function OtpBrand() {
  const t = await getT();
  return (
    <AuthBrand>
      <h2>{t("ยืนยันว่าเป็นคุณ", "Confirm it's you")}</h2>
      <p className="fq-ab-lead">{t("รหัสใช้ได้ครั้งเดียวภายใน 5 นาที อย่าบอกรหัสนี้กับใคร ทีม FINQUETT จะไม่ขอรหัสจากคุณ", "The code works once, for 5 minutes. Never share it. The FINQUETT team will never ask for it.")}</p>
      <div className="fq-ab-card" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ flex: "none", width: 56, height: 56, borderRadius: 18, background: "rgba(232,123,53,.2)", color: "#FFB27F", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShieldCheck size={26} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span style={{ fontSize: 15, lineHeight: 1.6, color: "#E3E9F6" }}>{t("ข้อมูลส่วนตัวเก็บตาม PDPA ขอดู แก้ไข หรือลบได้ทุกเมื่อจากหน้าโปรไฟล์", "Personal data is kept under the PDPA. View, edit or delete it any time from your profile.")}</span>
      </div>
    </AuthBrand>
  );
}
