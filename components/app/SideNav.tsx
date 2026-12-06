"use client";
import Link from "next/link";
import { House, Newspaper, Sparkle, User, ChartLine, Bookmark, Bell } from "lucide-react";
import { LogoMark } from "@/components/landing/LogoMark";
import type { Session } from "@/lib/session";
import { useT } from "@/components/LangProvider";

export type NavKey = "home" | "news" | "ai" | "profile" | "wrap" | "saved" | "notifications" | "none";

const MAIN = [
  { key: "home", href: "/", label: "หน้าแรก", en: "Home", Icon: House },
  { key: "news", href: "/news", label: "News", en: "News", Icon: Newspaper },
  { key: "ai", href: "/ai", label: "ถาม AI", en: "Ask AI", Icon: Sparkle },
  { key: "profile", href: "/profile", label: "โปรไฟล์", en: "Profile", Icon: User },
] as const;

const MINE = [
  { key: "wrap", href: "/wrap/weekly", label: "Finance Wrap", en: "Finance Wrap", Icon: ChartLine },
  { key: "saved", href: "/profile/saved", label: "ถูกใจและบันทึกไว้", en: "Liked & saved", Icon: Bookmark },
  { key: "notifications", href: "/notifications", label: "การแจ้งเตือน", en: "Notifications", Icon: Bell },
] as const;

/** Desktop side menu 248px / tablet rail 92px (HANDOFF §11.2, web.css .fq-side). */
export function SideNav({ active, session }: { active: NavKey; session: Session }) {
  const t = useT();
  const pro = session.plan === "pro";
  return (
    <nav className="fq-side" aria-label={t("เมนูหลัก", "Main menu")}>
      <Link className="fq-brand" href="/" aria-label={t("FINQUETT หน้าแรก", "FINQUETT home")}>
        <LogoMark size={41} />
        <span className="fq-brand-word">
          FINQUE<span style={{ color: "#E87B35" }}>TT</span>
        </span>
      </Link>
      {MAIN.map(({ key, href, label, en, Icon }) => (
        <Link key={key} className={`fq-item${active === key ? " on" : ""}`} href={href} aria-current={active === key ? "page" : undefined}>
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          <span>{t(label, en)}</span>
          <span className="dot" />
        </Link>
      ))}
      <div className="fq-sep" />
      <span className="fq-cap">{t("ของฉัน", "Mine")}</span>
      {MINE.map(({ key, href, label, en, Icon }) => (
        <Link key={key} className={`fq-item fq-side-extra${active === key ? " on" : ""}`} href={href} aria-current={active === key ? "page" : undefined}>
          <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
          <span>{t(label, en)}</span>
          <span className="dot" />
        </Link>
      ))}
      {!pro && (
        <Link className="fq-side-pro" href="/pro">
          <span aria-hidden="true" style={{ position: "absolute", top: -50, right: -40, width: 120, height: 120, borderRadius: 999, background: "radial-gradient(closest-side, rgba(232,123,53,.9), rgba(232,123,53,0))" }} />
          <b style={{ position: "relative", fontFamily: "var(--font-display)", fontSize: 16 }}>{t("อัปเกรดเป็น Pro", "Upgrade to Pro")}</b>
          <span style={{ position: "relative", fontSize: 12, lineHeight: 1.5, color: "#C4CEE3" }}>{t("ข่าวเรียลไทม์ การวิเคราะห์ AI และ Finance Wrap", "Real-time news, AI analysis and Finance Wrap")}</span>
          <span style={{ position: "relative", alignSelf: "flex-start", height: 32, padding: "0 12px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 12, fontWeight: 700, lineHeight: "32px" }}>{t("ทดลองฟรี 15 วัน", "15-day free trial")}</span>
        </Link>
      )}
      <Link className="fq-me" href="/profile" style={pro ? { marginTop: "auto" } : undefined}>
        <Avatar name={session.nickname} size={38} />
        <span className="fq-me-text" style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
          <b style={{ fontSize: 14 }}>{session.nickname}</b>
          <span style={{ fontSize: 12, color: pro ? "#B4561A" : "#6B768C", fontWeight: pro ? 700 : 400 }}>{pro ? "Pro" : "Free forever"}</span>
        </span>
      </Link>
    </nav>
  );
}

export function Avatar({ name, size = 38 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ flex: "none", width: size, height: size, borderRadius: 999, background: "linear-gradient(140deg, #E87B35, #233C78)", color: "#FFFFFF", fontWeight: 700, fontSize: size * 0.4, display: "flex", alignItems: "center", justifyContent: "center" }}
    >
      {name.slice(0, 1)}
    </span>
  );
}
