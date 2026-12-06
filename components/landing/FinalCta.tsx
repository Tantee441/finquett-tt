import Link from "next/link";
import { LOGIN_HREF } from "@/lib/content";

export function FinalCta() {
  return (
    <section className="lp-final">
      <div className="lp-in">
        <h2 className="lp-h2" style={{ color: "#FFFFFF", textShadow: "0 1px 2px rgba(120,35,0,.5)" }}>
          <span style={{ whiteSpace: "nowrap" }}>เริ่มอ่านข่าวการเงินแบบเข้าใจง่าย</span> <span style={{ whiteSpace: "nowrap" }}>ตั้งแต่วันนี้</span>
        </h2>
        <p style={{ margin: "0 0 28px", fontSize: 18, fontWeight: 600, textShadow: "0 1px 2px rgba(120,35,0,.5)" }}>ฟรีตลอดไป ไม่ต้องผูกบัตร</p>
        <Link href={LOGIN_HREF} className="lp-btn" style={{ background: "#FFFFFF", color: "#B4561A", boxShadow: "0 12px 26px rgba(120,35,0,.25)" }} data-cta="final">
          เริ่มใช้ฟรี
        </Link>
      </div>
    </section>
  );
}
