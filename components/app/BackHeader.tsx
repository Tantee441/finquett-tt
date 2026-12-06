"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useT } from "@/components/LangProvider";

/** Sub-page header: 44px back button + h1 + optional lead (DCalendar, DTopics, DSaved...). */
export function BackHeader({ href, title, lead, children }: { href: string; title: string; lead?: string; children?: React.ReactNode }) {
  const t = useT();
  return (
    <header className="fq-bh" style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
      <Link href={href} aria-label={t("ย้อนกลับ", "Back")} className="fq-bh-back" style={{ flex: "none", width: 44, height: 44, borderRadius: 14, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", display: "flex", alignItems: "center", justifyContent: "center", color: "#233C78" }}>
        <ArrowLeft size={20} strokeWidth={2} aria-hidden="true" />
      </Link>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1.25, fontWeight: 700 }}>{title}</h1>
        {lead && <p style={{ margin: "4px 0 0", fontSize: 15, color: "#5B6476" }}>{lead}</p>}
      </div>
      {children}
    </header>
  );
}
