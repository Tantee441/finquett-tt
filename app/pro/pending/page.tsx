import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { CoPage } from "@/components/billing/CoTop";

export const metadata: Metadata = { title: "รอการยืนยันการชำระเงิน" };

/**
 * Store purchase waiting for approval — Ask to Buy, Play "pending payment"
 * (HANDOFF §13.2, design/source/PIAPPending). Pro turns on by itself when the
 * store confirms (server notification); nothing to do here.
 */
export default function Page() {
  return (
    <CoPage>
      <main id="main" className="fq-co-solo" style={{ maxWidth: 460 }}>
        <Link href="/pro" aria-label="ย้อนกลับ" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, marginTop: 12, borderRadius: 14, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", color: "#233C78" }}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center", paddingTop: 36 }}>
          <span aria-hidden="true" style={{ width: 84, height: 84, borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Clock size={38} strokeWidth={1.8} />
          </span>
          <h1 style={{ margin: "6px 0 0", fontFamily: "var(--font-display)", fontSize: 28, lineHeight: 1.3, fontWeight: 700 }}>รอการยืนยันการชำระเงิน</h1>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: "#4A5468" }}>ร้านค้ายังไม่ยืนยันรายการนี้ เช่น รอผู้ปกครองอนุมัติ หรือเลือกจ่ายด้วยวิธีที่ต้องชำระภายหลัง</p>
          <div style={{ width: "100%", padding: "16px 18px", borderRadius: 20, background: "#FFFFFF", boxShadow: "0 6px 18px rgba(35,60,120,.06)", fontSize: 14, lineHeight: 1.7, color: "#33405A", textAlign: "left", boxSizing: "border-box" }}>
            <b style={{ display: "block", marginBottom: 4, color: "#0F1B33" }}>เกิดอะไรต่อ</b>
            เมื่อร้านค้ายืนยันแล้ว เราจะเปิด Pro ให้อัตโนมัติและส่งแจ้งเตือน ระหว่างนี้ใช้แพ็กเกจ Free forever ได้ตามปกติ ถ้าไม่ได้รับการยืนยัน รายการจะถูกยกเลิกเองโดยไม่เสียเงิน
          </div>
          <Link href="/" className="fa-btn primary block" style={{ width: "100%", marginTop: 6 }}>กลับหน้าแรก</Link>
        </div>
      </main>
    </CoPage>
  );
}
