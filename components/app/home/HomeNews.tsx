"use client";
import { useState } from "react";
import type { NewsItem } from "@/lib/api/types";
import { ChipRow } from "@/components/ui/Chips";
import { NewsCard } from "@/components/ui/NewsCard";
import { useTopicChips } from "@/lib/topic-chips";
import { useT } from "@/components/LangProvider";

export function HomeNews({ news, topics }: { news: NewsItem[]; topics?: string[] }) {
  const t = useT();
  const chips = useTopicChips(topics, t("ทุกหมวด", "All categories"));
  const [cat, setCat] = useState("all");
  const list = (cat === "all" ? news : news.filter((n) => n.group === cat)).slice(0, 4);
  return (
    <>
      <ChipRow options={chips} value={cat} onChange={setCat} label={t("กรองตามหมวด", "Filter by category")} />
      <div className="fq-grid2" aria-live="polite">
        {list.map((n) => (
          <NewsCard key={n.id} n={n} />
        ))}
        {list.length === 0 && <p style={{ margin: 0, color: "#5B6476" }}>{t("ยังไม่มีข่าวในหมวดนี้รอบนี้", "No news in this category this round yet")}</p>}
      </div>
    </>
  );
}
