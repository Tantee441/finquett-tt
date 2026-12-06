import Link from "next/link";
import { getLang, getT } from "@/lib/lang-server";

export async function Footer() {
  const t = await getT();
  return (
    <footer className="lp-foot">
      <div className="lp-in" style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 320 }}>
          <b style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "#FFFFFF" }}>
            FINQUE<span style={{ color: "#E87B35" }}>TT</span>
          </b>
          <span style={{ fontSize: 14, lineHeight: 1.6 }}>Think Beyond Finance. {t("ข่าวการเงินสรุปด้วย AI เพื่อให้ข้อมูลเท่านั้น ไม่ใช่คำแนะนำการลงทุน", "AI-summarised finance news, for information only. Not investment advice.")}</span>
        </div>
        <nav aria-label={t("ลิงก์ท้ายหน้า", "Footer links")} style={{ display: "flex", flexWrap: "wrap", gap: 40, fontSize: 14 }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <b style={{ color: "#FFFFFF" }}>{t("ผลิตภัณฑ์", "Product")}</b>
            <a href="#features">{t("ฟีเจอร์", "Features")}</a>
            <a href="#pricing">{t("ราคา", "Pricing")}</a>
            <a href="#faq">{t("คำถามที่พบบ่อย", "FAQ")}</a>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <b style={{ color: "#FFFFFF" }}>{t("นโยบาย", "Policies")}</b>
            <Link href="/legal/privacy">{t("ความเป็นส่วนตัว", "Privacy")}</Link>
            <Link href="/legal/terms">{t("ข้อกำหนดการใช้งาน", "Terms of use")}</Link>
          </span>
          <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <b style={{ color: "#FFFFFF" }}>{t("ติดต่อ", "Contact")}</b>
            {/* TODO(before launch): real email + Facebook / LINE OA */}
            <span>{t("[อีเมลติดต่อ]", "[Contact email]")}</span>
            <span>[Facebook / LINE OA]</span>
          </span>
        </nav>
      </div>
      <p className="lp-in" style={{ marginTop: 36, marginBottom: 0, fontSize: 13, color: "#8D9AB3" }}>
        © {new Date().getFullYear()} FINQUETT
      </p>
    </footer>
  );
}
