import Link from "next/link";
import type { NewsItem } from "@/lib/api/types";
import { ArtThumb } from "./ArtThumb";
import { ImportanceBadge } from "./ImportanceBadge";

/** Grid card: art 150px, category, importance, title, teaser (DHome / DNews). */
export function NewsCard({ n, artHeight = 150 }: { n: NewsItem; artHeight?: number }) {
  return (
    <Link href={`/story/${n.id}`} className="fq-card-link" style={{ display: "flex", flexDirection: "column", gap: 12, padding: 14, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", textDecoration: "none", color: "#0F1B33" }}>
      <span style={{ height: artHeight, borderRadius: 16, overflow: "hidden", display: "block" }}>
        <ArtThumb kind={n.art} style={{ width: "100%", height: "100%" }} />
      </span>
      <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#2F5BA8" }}>{n.category}</span>
        <ImportanceBadge level={n.importance} />
      </span>
      <b style={{ fontSize: 17, lineHeight: 1.45, fontWeight: 600 }}>{n.title}</b>
      {n.teaser && <span style={{ fontSize: 14, lineHeight: 1.6, color: "#5B6476" }}>{n.teaser}</span>}
    </Link>
  );
}

/** Compact list row: 112×84 art + text (DNews list, related, saved). */
export function NewsRow({ n, meta }: { n: NewsItem; meta?: string }) {
  return (
    <Link href={`/story/${n.id}`} className="fq-card-link" style={{ display: "flex", gap: 14, alignItems: "center", padding: 12, borderRadius: 20, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.05)", textDecoration: "none", color: "#0F1B33" }}>
      <span style={{ flex: "none", width: 112, height: 84, borderRadius: 14, overflow: "hidden" }}>
        <ArtThumb kind={n.art} style={{ width: "100%", height: "100%" }} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#2F5BA8" }}>{n.category}</span>
          <ImportanceBadge level={n.importance} short />
        </span>
        <b style={{ fontSize: 15, lineHeight: 1.45, fontWeight: 600 }}>{n.title}</b>
        {meta && <span style={{ fontSize: 12, color: "#6B768C" }}>{meta}</span>}
      </span>
    </Link>
  );
}
