"use client";
import Link from "next/link";
import { useT } from "@/components/LangProvider";
import type { WrapData } from "@/lib/wraps";

const pill = { height: 26, padding: "0 11px", borderRadius: 999, fontSize: 12, fontWeight: 700, lineHeight: "26px" } as const;
const base = { position: "relative", minHeight: 170, boxSizing: "border-box", padding: "22px 24px", borderRadius: 28, overflow: "hidden", display: "flex", flexDirection: "column", textDecoration: "none" } as const;

/** Weekly / Monthly Wrap banners, from the latest published Wraps; nothing when neither exists. */
export function WrapBanners({ weekly, monthly }: { weekly: WrapData | null; monthly: WrapData | null }) {
  const t = useT();
  if (!weekly && !monthly) return null;
  return (
    <div className="fq-grid2" style={{ marginBottom: 18 }}>
      {weekly && (
      <Link href="/wrap/weekly" style={{ ...base, color: "#FFFFFF", background: "linear-gradient(120deg, #3459B0 0%, #233C78 50%, #0B1A38 100%)", boxShadow: "0 14px 30px rgba(35,60,120,.24)" }}>
        <span aria-hidden="true" style={{ position: "absolute", top: -50, right: -40, width: 180, height: 180, borderRadius: 999, background: "#E87B35" }} />
        <b aria-hidden="true" style={{ position: "absolute", top: 24, right: 30, fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1, color: "#0B1A38" }}>{weekly.stats[0]?.v}</b>
        <span style={{ position: "relative", display: "flex", gap: 6 }}>
          <span style={{ ...pill, background: "rgba(255,255,255,.16)" }}>Weekly Wrap</span>
          <span style={{ ...pill, padding: "0 9px", background: "rgba(232,123,53,.28)", color: "#FFC9A3" }}>Pro</span>
        </span>
        <b style={{ position: "relative", marginTop: 12, maxWidth: "calc(100% - 170px)", fontFamily: "var(--font-display)", fontSize: 24, lineHeight: 1.25 }}>{weekly.title}</b>
        <span style={{ flex: 1 }} />
        <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14, color: "#C4CEE3" }}>{weekly.range}</span>
          <span style={{ height: 36, padding: "0 16px", borderRadius: 999, background: "#FFFFFF", color: "#233C78", fontSize: 14, fontWeight: 700, lineHeight: "36px" }}>{t("เปิดดู", "Open")}</span>
        </span>
      </Link>
      )}
      {monthly && (
      <Link href="/wrap/monthly" style={{ ...base, color: "#0B1A38", background: "linear-gradient(120deg, #F6A86F 0%, #E87B35 55%, #C9621F 100%)", boxShadow: "0 14px 30px rgba(232,123,53,.24)" }}>
        <span aria-hidden="true" style={{ position: "absolute", top: -50, right: -40, width: 180, height: 180, borderRadius: 999, background: "#233C78" }} />
        <b aria-hidden="true" style={{ position: "absolute", top: 24, right: 44, fontFamily: "var(--font-display)", fontSize: 52, lineHeight: 1, color: "#FFFFFF" }}>{monthly.stats[0]?.v}</b>
        <span style={{ position: "relative", display: "flex", gap: 6 }}>
          <span style={{ ...pill, background: "rgba(11,26,56,.12)" }}>Monthly Wrap</span>
          <span style={{ ...pill, padding: "0 9px", background: "rgba(11,26,56,.12)" }}>Pro</span>
        </span>
        <b style={{ position: "relative", marginTop: 12, maxWidth: "calc(100% - 170px)", fontFamily: "var(--font-display)", fontSize: 24, lineHeight: 1.25 }}>{monthly.title}</b>
        <span style={{ flex: 1 }} />
        <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14, color: "rgba(11,26,56,.75)" }}>{monthly.range}</span>
          <span style={{ height: 36, padding: "0 16px", borderRadius: 999, background: "#0B1A38", color: "#FFFFFF", fontSize: 14, fontWeight: 700, lineHeight: "36px" }}>{t("เปิดดู", "Open")}</span>
        </span>
      </Link>
      )}
    </div>
  );
}
