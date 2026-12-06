"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { load } from "@/lib/client-store";
import { Bell, Search } from "lucide-react";
import { useT } from "@/components/LangProvider";

/** Top of signed-in pages: eyebrow + h1, search pill (→ /news?q=), bell. */
export function PageHeader({ eyebrow, title, search = true, children }: { eyebrow?: string; title: string; search?: boolean; children?: React.ReactNode }) {
  const t = useT();
  const [unread, setUnread] = useState(false);
  useEffect(() => setUnread(!load<boolean>("notif_read", true)), []);
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
      <span style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 2 }}>
        {eyebrow && <span style={{ fontSize: 14, color: "#5B6476" }}>{eyebrow}</span>}
        <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 700 }}>{title}</h1>
      </span>
      {children}
      {search && (
        <form action="/news" role="search" style={{ flex: "0 1 380px", display: "flex", alignItems: "center", gap: 10, height: 48, padding: "0 16px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", color: "#5B6476" }}>
          <Search size={19} strokeWidth={1.8} aria-hidden="true" />
          <label className="fq-sr" htmlFor="fq-q">{t("ค้นหาข่าว", "Search news")}</label>
          <input id="fq-q" name="q" type="search" placeholder={t("ค้นหาข่าว บริษัท หรือหัวข้อ", "Search news, companies or topics")} style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: "inherit", fontSize: 15, color: "#0F1B33" }} />
        </form>
      )}
      <Link href="/notifications" aria-label={unread ? t("การแจ้งเตือน (มีรายการใหม่)", "Notifications (new)") : t("การแจ้งเตือน", "Notifications")} style={{ position: "relative", width: 48, height: 48, borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", color: "#0F1B33", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Bell size={20} strokeWidth={1.8} aria-hidden="true" />
        {unread && <span style={{ position: "absolute", top: 11, right: 12, width: 8, height: 8, borderRadius: 999, background: "#E87B35", border: "2px solid #FFFFFF" }} />}
      </Link>
    </header>
  );
}
