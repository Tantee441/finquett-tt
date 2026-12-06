import Link from "next/link";
import { LogoMark } from "./LogoMark";
import { LOGIN_HREF } from "@/lib/content";

export function MarketingNav() {
  return (
    <header className="lp-in lp-nav" style={{ position: "relative" }}>
      <Link href="/" aria-label="FINQUETT หน้าแรก" className="lp-logo">
        <LogoMark size={36} />
        <span className="lp-logo-word">
          FINQUE<span style={{ color: "#E87B35" }}>TT</span>
        </span>
      </Link>
      <nav className="lp-nav-links" aria-label="เมนูหน้าแรก">
        <a href="#features">ฟีเจอร์</a>
        <a href="#how">ใช้งานยังไง</a>
        <a href="#pricing">ราคา</a>
        <a href="#faq">คำถามที่พบบ่อย</a>
      </nav>
      <span style={{ flex: 1 }} className="lp-only-m" />
      <Link href={LOGIN_HREF} className="lp-only-d" style={{ fontSize: 15, fontWeight: 600, color: "#233C78", textDecoration: "none" }}>
        เข้าสู่ระบบ
      </Link>
      <Link href={LOGIN_HREF} className="lp-btn primary" style={{ height: 44, padding: "0 20px", fontSize: 15 }} data-cta="nav">
        เริ่มใช้ฟรี
      </Link>
    </header>
  );
}
