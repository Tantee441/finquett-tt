import Link from "next/link";
import { LogoMark } from "./LogoMark";
import { LOGIN_HREF } from "@/lib/content";
import { getLang, getT } from "@/lib/lang-server";
import { LangSwitch } from "@/components/auth/LangSwitch";

export async function MarketingNav() {
  const lang = await getLang();
  const t = await getT();
  return (
    <header className="lp-in lp-nav" style={{ position: "relative" }}>
      <Link href={lang === "en" ? "/en" : "/"} aria-label={t("FINQUETT หน้าแรก", "FINQUETT home")} className="lp-logo">
        <LogoMark size={36} />
        <span className="lp-logo-word">
          FINQUE<span style={{ color: "#E87B35" }}>TT</span>
        </span>
      </Link>
      <nav className="lp-nav-links" aria-label={t("เมนูหน้าแรก", "Main menu")}>
        <a href="#features">{t("ฟีเจอร์", "Features")}</a>
        <a href="#how">{t("ใช้งานยังไง", "How it works")}</a>
        <a href="#pricing">{t("ราคา", "Pricing")}</a>
        <a href="#faq">{t("คำถามที่พบบ่อย", "FAQ")}</a>
      </nav>
      <span style={{ flex: 1 }} className="lp-only-m" />
      <LangSwitch compact />
      <Link href={LOGIN_HREF} className="lp-only-d" style={{ fontSize: 15, fontWeight: 600, color: "#233C78", textDecoration: "none" }}>
        {t("เข้าสู่ระบบ", "Log in")}
      </Link>
      <Link href={LOGIN_HREF} className="lp-btn primary" style={{ height: 44, padding: "0 20px", fontSize: 15 }} data-cta="nav">
        {t("เริ่มใช้ฟรี", "Start free")}
      </Link>
    </header>
  );
}
