"use client";
import Link from "next/link";
import { useT } from "@/components/LangProvider";

/** Placeholder ad slots render only when NEXT_PUBLIC_ADS=1 (no ad network is connected yet). */
export const ADS_ON = process.env.NEXT_PUBLIC_ADS === "1";

/** Ad slot for free users only (HANDOFF §5). Callers must not render it for Pro. */
export function AdCard({ height = 140 }: { height?: number }) {
  const t = useT();
  if (!ADS_ON) return null;
  return (
    <aside aria-label={t("โฆษณา", "Ad")} style={{ padding: 16, borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#8D97A8" }}>
        <span style={{ height: 18, padding: "0 6px", borderRadius: 6, border: "1px solid rgba(15,27,51,.14)", fontWeight: 700, lineHeight: "16px" }}>{t("โฆษณา", "Ad")}</span>{t("ชื่อผู้สนับสนุน", "Sponsor name")}
      </span>
      <span aria-hidden="true" style={{ height, borderRadius: 14, background: "repeating-linear-gradient(135deg, #EEF2F8 0 10px, #E4E9F2 10px 20px)", color: "#8D9AB3", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {t("พื้นที่โฆษณา", "Ad space")} 300×{height}
      </span>
      <b style={{ fontSize: 15, lineHeight: 1.45, fontWeight: 600 }}>{t("ข้อความโฆษณาไม่เกินสองบรรทัด วางตรงนี้", "Ad copy of up to two lines goes here")}</b>
      <Link href="/pro" style={{ alignSelf: "flex-start", fontSize: 12, fontWeight: 600, color: "#5B6476" }}>
        {t("ปิดโฆษณาด้วย Pro", "Remove ads with Pro")}
      </Link>
    </aside>
  );
}
