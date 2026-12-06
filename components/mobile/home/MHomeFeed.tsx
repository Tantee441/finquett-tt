"use client";
import Link from "next/link";
import { useState } from "react";
import { Clock } from "lucide-react";
import type { NewsItem, Round } from "@/lib/api/types";
import { MChips } from "../MChips";
import { MNewsRow } from "../MobileParts";
import { ArtThumb } from "@/components/ui/ArtThumb";
import { useTopicChips } from "@/lib/topic-chips";
import { useT } from "@/components/LangProvider";

export function MHomeFeed({ news, hero, round, topics }: { news: NewsItem[]; hero: NewsItem | null; round: Round; topics?: string[] }) {
  const t = useT();
  const chips = useTopicChips(topics, t("สำหรับคุณ", "For you"));
  const [cat, setCat] = useState("all");
  const list = (cat === "all" ? news : news.filter((n) => n.category === cat)).slice(0, 4);
  return (
    <>
      <div style={{ padding: "22px 0 14px" }}>
        <MChips options={chips} value={cat} onChange={setCat} label={t("กรองตามหัวข้อ", "Filter by topic")} />
      </div>
      {hero && cat === "all" && (
        <Link href={`/story/${hero.id}`} style={{ position: "relative", display: "block", height: 330, margin: "0 16px", borderRadius: 30, overflow: "hidden", textDecoration: "none", color: "#FFFFFF" }}>
          <span style={{ position: "absolute", inset: 0, display: "flex" }}>
            <ArtThumb kind={hero.art} />
          </span>
          <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,12,26,0) 30%, rgba(7,12,26,.92) 100%)" }} />
          <span style={{ position: "absolute", top: 16, left: 16, display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(185,28,28,.9)", fontSize: 12, fontWeight: 700 }}>
            <span style={{ width: 6, height: 6, borderRadius: 9, background: "#FFFFFF" }} />
            {t("ข่าวด่วน", "Breaking")}
          </span>
          <span style={{ position: "absolute", left: 18, right: 18, bottom: 18, display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#C4CEE3" }}>{hero.category} · {t(`อ่าน ${hero.readMinutes ?? 3} นาที`, `${hero.readMinutes ?? 3} min read`)}</span>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 23, lineHeight: 1.3, fontWeight: 700 }}>{hero.title}</b>
            {hero.sources?.length ? <span style={{ fontSize: 13, color: "#93A1BE" }}>{hero.sources[0].name}{hero.sources.length > 1 ? t(` และอีก ${hero.sources.length - 1} แหล่ง`, ` and ${hero.sources.length - 1} more`) : ""}</span> : null}
          </span>
        </Link>
      )}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10, margin: "26px 20px 10px" }}>
        <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>{t(`ข่าวรอบ ${round.slot}`, `${round.slot} round news`)}</h2>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{t(`${news.length} ข่าว เรียงตามความสำคัญ`, `${news.length} stories, ranked by importance`)}</span>
        </span>
        <span style={{ flex: "none", display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: "0 12px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", fontSize: 12, color: "#5B6476" }}>
          <Clock size={13} aria-hidden="true" />
          {t("รอบถัดไป", "Next round")} {round.slot === "18:00" ? "06:00" : "18:00"}
        </span>
      </div>
      <div aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 10, padding: "0 16px" }}>
        {list.map((n) => (
          <MNewsRow key={n.id} n={n} />
        ))}
        {list.length === 0 && <p style={{ margin: 0, color: "#5B6476" }}>{t("ยังไม่มีข่าวในหัวข้อนี้รอบนี้", "No news in this topic this round yet")}</p>}
        <Link href="/news" style={{ alignSelf: "center", marginTop: 6, height: 44, padding: "0 22px", borderRadius: 999, border: "1px solid rgba(35,60,120,.2)", background: "#FFFFFF", color: "#233C78", fontSize: 15, fontWeight: 700, lineHeight: "42px", textDecoration: "none" }}>{t("ดูข่าวทั้งหมด", "See all news")}</Link>
      </div>
    </>
  );
}
