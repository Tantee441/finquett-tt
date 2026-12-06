import Link from "next/link";
import type { NewsItem } from "@/lib/api/types";
import { ArtThumb } from "./ArtThumb";
import { ImportanceBadge } from "./ImportanceBadge";

/** Full-width row (DNews): 112×84 art, category + importance, title 17px, teaser. */
export function NewsListItem({ n, meta }: { n: NewsItem; meta?: React.ReactNode }) {
  return (
    <Link href={`/story/${n.id}`} className="fq-card-link" style={{ display: "flex", gap: 16, alignItems: "center", padding: 14, borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", textDecoration: "none", color: "#0F1B33" }}>
      <span style={{ flex: "none", width: 112, height: 84, borderRadius: 16, overflow: "hidden" }}>
        <ArtThumb kind={n.art} style={{ width: "100%", height: "100%" }} />
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#2F5BA8" }}>{n.category}</span>
          <ImportanceBadge level={n.importance} />
          {meta}
        </span>
        <b style={{ fontSize: 17, lineHeight: 1.45, fontWeight: 600 }}>{n.title}</b>
        {n.teaser && <span style={{ fontSize: 14, lineHeight: 1.55, color: "#5B6476" }}>{n.teaser}</span>}
      </span>
    </Link>
  );
}
