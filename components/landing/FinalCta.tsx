import Link from "next/link";
import { LOGIN_HREF } from "@/lib/content";
import { getLang, getT } from "@/lib/lang-server";

export async function FinalCta() {
  const t = await getT();
  return (
    <section className="lp-final">
      <div className="lp-in">
        <h2 className="lp-h2" style={{ color: "#FFFFFF", textShadow: "0 1px 2px rgba(120,35,0,.5)" }}>
          <span style={{ whiteSpace: "nowrap" }}>{t("เริ่มอ่านข่าวการเงินแบบเข้าใจง่าย", "Start reading finance news")}</span> <span style={{ whiteSpace: "nowrap" }}>{t("ตั้งแต่วันนี้", "the easy way, today")}</span>
        </h2>
        <p style={{ margin: "0 0 28px", fontSize: 18, fontWeight: 600, textShadow: "0 1px 2px rgba(120,35,0,.5)" }}>{t("ฟรีตลอดไป ไม่ต้องผูกบัตร", "Free forever, no card needed")}</p>
        <Link href={LOGIN_HREF} className="lp-btn" style={{ background: "#FFFFFF", color: "#B4561A", boxShadow: "0 12px 26px rgba(120,35,0,.25)" }} data-cta="final">
          {t("เริ่มใช้ฟรี", "Start free")}
        </Link>
      </div>
    </section>
  );
}
