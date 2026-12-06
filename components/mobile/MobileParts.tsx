"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { NewsItem } from "@/lib/api/types";
import { ArtThumb } from "@/components/ui/ArtThumb";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";
import { useT } from "@/components/LangProvider";
import { ADS_ON } from "@/components/ui/AdCard";

/** Phone page header: round back button, title, optional right slot. */
export function MHeader({ back, title, sub, right }: { back?: string; title: string; sub?: string; right?: React.ReactNode }) {
  const t = useT();
  return (
    <header style={{ position: "relative", display: "flex", alignItems: "center", gap: back ? 6 : 12, padding: back ? "14px 16px 6px 6px" : "18px 20px 10px" }}>
      {back && (
        <Link href={back} aria-label={t("ย้อนกลับ", "Back")} style={{ flex: "none", width: 44, height: 44, color: "#0F1B33", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowLeft size={22} aria-hidden="true" />
        </Link>
      )}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: back ? 26 : 28, lineHeight: 1.25, fontWeight: 700 }}>{title}</h1>
        {sub && <span style={{ fontSize: 13, color: "#5B6476" }}>{sub}</span>}
      </div>
      {right}
    </header>
  );
}

export const mIconBtn: React.CSSProperties = { position: "relative", flex: "none", width: 44, height: 44, borderRadius: 999, border: "1px solid rgba(15,27,51,.08)", background: "rgba(255,255,255,.8)", color: "#0F1B33", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", cursor: "pointer" };

export const mCard: React.CSSProperties = { borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" };

/** Compact news row: 76px art, category, title, importance (PHome / PNews list). */
export function MNewsRow({ n, meta, thumb = 76 }: { n: NewsItem; meta?: string; thumb?: number }) {
  const t = useT();
  return (
    <Link href={`/story/${n.id}`} style={{ ...mCard, display: "flex", gap: 14, alignItems: "center", padding: 12, textDecoration: "none", color: "#0F1B33" }}>
      <span style={{ flex: "none", width: thumb, height: thumb, borderRadius: 16, overflow: "hidden", display: "flex" }}>
        <ArtThumb kind={n.art} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#2F5BA8" }}>{n.category}</span>
        <b style={{ fontSize: 15, lineHeight: 1.4, fontWeight: 600 }}>{n.title}</b>
        <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, fontSize: 12, color: "#5B6476" }}>
          <ImportanceBadge level={n.importance} />
          {meta ?? t("AI สรุป", "AI summary")}
        </span>
      </span>
    </Link>
  );
}

export function MAd() {
  const t = useT();
  if (!ADS_ON) return null;
  return (
    <aside aria-label={t("โฆษณา", "Ad")} style={{ ...mCard, boxShadow: "none", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <span aria-hidden="true" style={{ flex: "none", width: 84, height: 84, borderRadius: 14, background: "repeating-linear-gradient(135deg, #EEF2F8 0 8px, #E4E9F2 8px 16px)", color: "#8D9AB3", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>AD</span>
        <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#8D97A8" }}>
            <span style={{ height: 18, padding: "0 6px", borderRadius: 6, border: "1px solid rgba(15,27,51,.14)", fontWeight: 700, lineHeight: "16px" }}>{t("โฆษณา", "Ad")}</span>{t("ชื่อผู้สนับสนุน", "Sponsor name")}
          </span>
          <b style={{ fontSize: 15, lineHeight: 1.4, fontWeight: 600 }}>{t("ข้อความโฆษณาไม่เกินสองบรรทัด วางตรงนี้", "Ad copy of up to two lines goes here")}</b>
          <span style={{ alignSelf: "flex-start", height: 30, padding: "0 12px", borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", fontSize: 12, fontWeight: 700, lineHeight: "30px" }}>{t("ดูเพิ่มเติม", "Learn more")}</span>
        </span>
      </div>
      <Link href="/pro" style={{ alignSelf: "flex-end", fontSize: 12, fontWeight: 600, color: "#5B6476" }}>{t("ปิดโฆษณาด้วย Pro", "Remove ads with Pro")}</Link>
    </aside>
  );
}
