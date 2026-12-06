import type { Metadata } from "next";
import { Bookmark, Check, Globe, LineChart, Sparkles, Zap } from "lucide-react";
import Link from "next/link";
import { requireSession } from "@/lib/session";
import { isProActive, nextBillingDate, PLAN_NAME, STORE_NAME, thaiDate } from "@/lib/api/billing";
import { getSubscription, trialUsed } from "@/lib/billing-server";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { PlanPicker } from "@/components/app/pro/PlanPicker";

export const metadata: Metadata = { title: "อัปเกรดเป็น Pro" };

const PERKS = [
  [Zap, "ข่าวสำคัญมากแบบเรียลไทม์"],
  [Sparkles, "ข้อเท็จจริง การวิเคราะห์ และลำดับเหตุการณ์"],
  [LineChart, "Finance Wrap รายสัปดาห์และรายเดือน"],
  [Globe, "หัวข้อไม่จำกัด เปลี่ยนได้ทันที"],
  [Bookmark, "บันทึกข่าว ค้นย้อนหลังได้ทั้งหมด ไม่มีโฆษณา"],
] as const;

type Cell = true | false | string;
const COMPARE: [string, Cell, Cell][] = [
  ["AI สรุปข่าวพร้อมแหล่งที่มา", true, true],
  ["หัวข้อข่าวที่ติดตาม", "3 หัวข้อ (มีผลวันถัดไป)", "ไม่จำกัด (มีผลทันที)"],
  ["อัปเดตข่าว 06:00 และ 18:00", true, true],
  ["ข่าวสำคัญมากแบบเรียลไทม์", false, true],
  ["ค้นหาข่าวย้อนหลัง / ปฏิทินข่าว", "7 วัน", "ทั้งหมด"],
  ["ข้อเท็จจริง การวิเคราะห์ และลำดับเหตุการณ์", false, true],
  ["Finance Wrap รายสัปดาห์และรายเดือน", false, true],
  ["ถาม AI แบบส่วนตัว", true, true],
  ["บันทึกข่าวไว้อ่านทีหลัง", false, true],
  ["โฆษณา", "มี", "ไม่มี"],
];

const line = "1px solid rgba(15,27,51,.06)";
function CellView({ v, pro }: { v: Cell; pro?: boolean }) {
  if (v === true) return <Check size={18} color={pro ? "#E87B35" : "#233C78"} aria-label="มี" style={{ display: "inline-block", verticalAlign: "middle" }} />;
  if (v === false) return <span style={{ color: "#AEB6C4" }} aria-label="ไม่มี">–</span>;
  return <span style={{ fontWeight: 600, color: pro ? "#8A4113" : "#33405A" }}>{v}</span>;
}

export default async function Page() {
  const session = await requireSession();
  const sub = await getSubscription(session.userId);
  const pro = isProActive(sub);
  const used = await trialUsed();
  return (
    <AppShell session={session} active="none" mobileSame>
      <BackHeader href="/profile" title={pro ? "สมาชิก Pro" : "อัปเกรดเป็น Pro"} lead="ข่าวทุกหัวข้อที่สนใจ การวิเคราะห์จาก AI และค้นข่าวย้อนหลังได้ทั้งหมด" />
      <div className="fq-cols-pay" style={{ marginBottom: 28 }}>
        <section style={{ position: "relative", overflow: "hidden", padding: 32, borderRadius: 32, background: "radial-gradient(60% 60% at 90% 0%, rgba(232,123,53,.45), transparent 70%), linear-gradient(160deg, #2C4A8F, #0B1A38)", color: "#FFFFFF", display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ alignSelf: "flex-start", height: 30, padding: "0 14px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 13, fontWeight: 800, lineHeight: "30px" }}>{pro ? "ใช้งานอยู่" : "ทดลองฟรี 15 วัน"}</span>
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.25, fontWeight: 700 }}>FINQUETT Pro</h2>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12, fontSize: 16 }}>
            {PERKS.map(([Icon, t]) => (
              <li key={t} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <span style={{ flex: "none", width: 30, height: 30, borderRadius: 10, background: "rgba(255,255,255,.12)", color: "#FFB27F", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon size={16} aria-hidden="true" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </section>
        {pro ? (
          <section role="status" style={{ display: "flex", flexDirection: "column", gap: 12, padding: 24, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>คุณเป็นสมาชิก Pro {sub ? PLAN_NAME[sub.plan] : ""}</h2>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "#4A5468" }}>
              {sub?.cancelAtPeriodEnd
                ? `ยกเลิกแล้ว ใช้ Pro ได้ถึง ${thaiDate(nextBillingDate(sub))}`
                : sub?.status === "trialing"
                  ? `ทดลองฟรีถึง ${thaiDate(nextBillingDate(sub))} ยกเลิกก่อนวันนั้นไม่เสียเงิน ฟีเจอร์ Pro ทั้งหมดเปิดใช้แล้ว`
                  : `ต่ออายุ ${sub ? thaiDate(sub.currentPeriodEnd) : ""} ฟีเจอร์ Pro ทั้งหมดเปิดใช้แล้ว`}
              {sub && ` ชำระผ่าน ${STORE_NAME[sub.store]}`}
            </p>
            <Link href="/profile/billing" className="fa-btn primary block" style={{ height: 52 }}>{sub && sub.store !== "stripe" ? "จัดการการสมัครสมาชิก" : "การชำระเงินและแพ็กเกจ"}</Link>
            <a href="/pro/plan?set=free" style={{ alignSelf: "center", fontSize: 13, color: "#5B6476" }}>กลับไปใช้ Free (โหมดทดสอบ)</a>
          </section>
        ) : (
          <PlanPicker trialUsed={used} />
        )}
      </div>
      <section>
        <h2 style={{ margin: "0 0 12px", fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 700 }}>เทียบแพ็กเกจ</h2>
        <div style={{ padding: 8, borderRadius: 28, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 15 }}>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: "left", padding: "16px 20px", fontSize: 15 }}>ฟีเจอร์</th>
                <th scope="col" style={{ width: 200, padding: "16px 20px", color: "#33405A" }}>Free forever</th>
                <th scope="col" style={{ width: 200, padding: "16px 20px", background: "linear-gradient(160deg,#233C78,#0B1A38)", color: "#FFFFFF", borderRadius: "16px 16px 0 0" }}>Pro</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(([f, a, b]) => (
                <tr key={f}>
                  <th scope="row" style={{ textAlign: "left", padding: "14px 20px", fontWeight: 500, borderTop: line }}>{f}</th>
                  <td style={{ textAlign: "center", padding: "14px 20px", borderTop: line }}><CellView v={a} /></td>
                  <td style={{ textAlign: "center", padding: "14px 20px", borderTop: line, background: "rgba(232,123,53,.07)" }}><CellView v={b} pro /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
