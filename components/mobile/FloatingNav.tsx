"use client";
import Link from "next/link";
import { Home, Newspaper, Sparkles, User } from "lucide-react";
import { useT } from "@/components/LangProvider";

export type MobileTab = "home" | "news" | "ai" | "me";
const TABS = [
  { k: "home", href: "/", label: "หน้าแรก", en: "Home", Icon: Home },
  { k: "news", href: "/news", label: "News", en: "News", Icon: Newspaper },
  { k: "ai", href: "/ai", label: "ถาม AI", en: "Ask AI", Icon: Sparkles },
  { k: "me", href: "/profile", label: "โปรไฟล์", en: "Profile", Icon: User },
] as const;

/** Floating bottom menu for phones (design/source/PNav). Shown on /, /news, /news/calendar, /ai, /profile. */
export function FloatingNav({ active }: { active: MobileTab }) {
  const t = useT();
  return (
    <nav aria-label={t("เมนูหลัก", "Main menu")} className="fq-fnav">
      {TABS.map(({ k, href, label, en, Icon }) => {
        const on = k === active;
        return (
          <Link key={k} href={href} aria-current={on ? "page" : undefined} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, fontSize: 11, textDecoration: "none", color: on ? "#233C78" : "#5B6476", fontWeight: on ? 700 : 500 }}>
            <Icon size={22} strokeWidth={on ? 2.2 : 1.8} fill={on ? "currentColor" : "none"} fillOpacity={on ? 0.12 : 0} aria-hidden="true" />
            {t(label, en)}
            <span aria-hidden="true" style={{ width: 4, height: 4, borderRadius: 9, background: on ? "#E87B35" : "transparent" }} />
          </Link>
        );
      })}
    </nav>
  );
}
