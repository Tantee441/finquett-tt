"use client";
import { useState } from "react";
import type { NewsItem } from "@/lib/api/types";
import { ChipRow } from "@/components/ui/Chips";
import { NewsCard } from "@/components/ui/NewsCard";

const CHIPS = [
  { key: "all", label: "ทุกหัวข้อ" },
  { key: "Central Banking", label: "Central Banking" },
  { key: "Stock Market", label: "Stock Market" },
  { key: "Digital Assets & Crypto", label: "Crypto" },
];

export function HomeNews({ news }: { news: NewsItem[] }) {
  const [cat, setCat] = useState("all");
  const list = (cat === "all" ? news : news.filter((n) => n.category === cat)).slice(0, 4);
  return (
    <>
      <ChipRow options={CHIPS} value={cat} onChange={setCat} label="กรองตามหัวข้อ" />
      <div className="fq-grid2" aria-live="polite">
        {list.map((n) => (
          <NewsCard key={n.id} n={n} />
        ))}
        {list.length === 0 && <p style={{ margin: 0, color: "#5B6476" }}>ยังไม่มีข่าวในหัวข้อนี้รอบนี้</p>}
      </div>
    </>
  );
}
