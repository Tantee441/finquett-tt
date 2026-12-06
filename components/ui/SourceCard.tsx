"use client";
import { ExternalLink } from "lucide-react";
import type { Source } from "@/lib/api/types";
import { useLang, useT } from "@/components/LangProvider";
import { localizeMeta } from "@/lib/format";

export function LogoSlot({ size = 40, radius = 12 }: { size?: number; radius?: number }) {
  return (
    <span aria-hidden="true" style={{ flex: "none", width: size, height: size, borderRadius: radius, border: "1.5px dashed #B7C2D8", background: "#F7F9FC", color: "#8D9AB3", fontSize: size > 34 ? 9 : 7, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
      LOGO
    </span>
  );
}

export function SourceCard({ s }: { s: Source }) {
  const t = useT();
  const lang = useLang();
  return (
    <a href={s.url} target="_blank" rel="noopener noreferrer" className="fq-card-link" style={{ display: "flex", flexDirection: "column", gap: 10, padding: 14, borderRadius: 20, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", textDecoration: "none", color: "#0F1B33" }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {s.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={s.logoUrl} alt="" width={40} height={40} style={{ borderRadius: 12 }} />
        ) : (
          <LogoSlot />
        )}
        <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
          <b style={{ fontSize: 14 }}>{s.name}</b>
          <span style={{ fontSize: 12, color: "#6B768C" }}>{localizeMeta(s.meta, lang)}</span>
        </span>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#233C78" }}>[{s.ref}]</span>
      </span>
      <span style={{ fontSize: 13, lineHeight: 1.5, color: "#5B6476" }}>{s.title}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: "#233C78" }}>
        {t("อ่านต้นฉบับ", "Read original")}
        <ExternalLink size={13} aria-hidden="true" />
        <span className="fq-sr">{t("(เปิดแท็บใหม่)", "(opens in a new tab)")}</span>
      </span>
    </a>
  );
}
