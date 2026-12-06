"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, Clock, Lock, Search } from "lucide-react";
import type { NewsItem, Plan } from "@/lib/api/types";
import { groupByRound, roundLabel } from "@/lib/rounds";
import { useLang } from "@/components/LangProvider";
import { makeT } from "@/lib/i18n";
import { MChips } from "../MChips";
import { MAd, MNewsRow } from "../MobileParts";

const CATS = [
  { key: "all", label: "ทุกหัวข้อที่ติดตาม", en: "All followed topics" },
  { key: "Central Banking", label: "Central Banking" },
  { key: "Stock Market", label: "Stock Market" },
  { key: "Digital Assets & Crypto", label: "Crypto" },
];

export function MNews({ news, plan, initialQ }: { news: NewsItem[]; plan: Plan; initialQ: string }) {
  const lang = useLang();
  const t = makeT(lang);
  const cats = CATS.map((c) => ({ key: c.key, label: c.en ? t(c.label, c.en) : c.label }));
  const free = plan === "free";
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState("all");
  const groups = useMemo(() => {
    const s = q.trim().toLowerCase();
    return groupByRound(news.filter((n) => (cat === "all" || n.category === cat) && (!s || (n.title + n.category + (n.teaser ?? "")).toLowerCase().includes(s))));
  }, [news, q, cat]);

  return (
    <>
      <header style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, padding: "20px 20px 12px" }}>
        <h1 style={{ flex: 1, margin: 0, fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 700 }}>News</h1>
        <Link href="/news/calendar" aria-label={t("ปฏิทินข่าว", "News calendar")} style={{ width: 46, height: 46, borderRadius: 999, border: "1px solid rgba(15,27,51,.08)", background: "rgba(255,255,255,.85)", color: "#233C78", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px rgba(35,60,120,.10)" }}>
          <CalendarDays size={20} aria-hidden="true" />
        </Link>
      </header>
      <form role="search" id="search" onSubmit={(e) => e.preventDefault()} style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, height: 52, margin: "0 16px", padding: "0 16px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", boxShadow: "0 8px 22px rgba(35,60,120,.08)", color: "#5B6476" }}>
        <Search size={19} aria-hidden="true" />
        <label htmlFor="m-news-q" className="fq-sr">{t("ค้นหาข่าว", "Search news")}</label>
        <input id="m-news-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ค้นหาข่าว บริษัท หรือหัวข้อ", "Search news, companies or topics")} style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: "inherit", fontSize: 16, color: "#0F1B33" }} />
      </form>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, margin: "10px 20px 0", fontSize: 13, color: "#5B6476" }}>
        <span style={{ display: "inline-flex", alignItems: "center", height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", fontWeight: 600 }}>{free ? t("7 วันล่าสุด", "Last 7 days") : t("ทั้งหมด", "All")}</span>
        {free && (
          <Link href="/pro" style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 28, padding: "0 12px", borderRadius: 999, border: "1px solid rgba(15,27,51,.10)", background: "#FFFFFF", color: "#5B6476", textDecoration: "none" }}>
            <Lock size={12} aria-hidden="true" />
            {t("ย้อนหลังกว่านี้: Pro", "Older: Pro")}
          </Link>
        )}
      </div>
      <p style={{ position: "relative", display: "flex", alignItems: "center", gap: 6, margin: "10px 20px 0", fontSize: 12, color: "#5B6476" }}>
        <Clock size={13} aria-hidden="true" />
        {t("อัปเดตทุกวัน 06:00 และ 18:00 หัวข้อละไม่เกิน 5 ข่าว", "Updated daily at 06:00 and 18:00, up to 5 stories per topic")}
      </p>
      <div style={{ padding: "16px 0 4px" }}>
        <MChips options={cats} value={cat} onChange={setCat} label={t("กรองตามหัวข้อ", "Filter by topic")} />
      </div>
      <div aria-live="polite">
        {groups.map((g) => (
          <section key={g.round.date + g.round.slot}>
            <h2 style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, margin: "18px 20px 10px", fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700 }}>
              {roundLabel(g.round, lang)}
              <span style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 400, color: "#5B6476" }}>{t(`${g.items.length} ข่าว`, `${g.items.length} stories`)}</span>
            </h2>
            <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10, padding: "0 16px" }}>
              {g.items.map((n) => (
                <MNewsRow key={n.id} n={n} thumb={72} />
              ))}
            </div>
          </section>
        ))}
        {groups.length === 0 && (
          <div style={{ position: "relative", margin: "18px 16px 0", padding: "28px 20px", borderRadius: 24, border: "1.5px dashed #C3CAD6", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 17 }}>{free ? t("ไม่พบข่าวใน 7 วันล่าสุด", "No news found in the last 7 days") : t("ไม่พบข่าว", "No news found")}</b>
            <span style={{ fontSize: 14, color: "#5B6476" }}>{free ? t("ลองคำที่สั้นลง หรือค้นย้อนหลังได้ทั้งหมดใน Pro", "Try a shorter term, or search the full archive with Pro") : t("ลองคำที่สั้นลง หรือเลือกหัวข้ออื่น", "Try a shorter term or another topic")}</span>
          </div>
        )}
      </div>
      {free && (
        <>
          <div style={{ position: "relative", margin: "18px 16px 0" }}>
            <MAd />
          </div>
          <Link href="/pro" style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8, margin: "20px 16px 0", padding: 20, borderRadius: 26, background: "linear-gradient(150deg, #233C78, #0B1A38)", color: "#FFFFFF", textDecoration: "none", boxShadow: "0 16px 34px rgba(35,60,120,.22)" }}>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>{t("ค้นหาข่าวเก่ากว่า 7 วัน", "Search news older than 7 days")}</b>
            <span style={{ fontSize: 14, lineHeight: 1.5, color: "#C4CEE3" }}>{t("Pro ค้นย้อนหลังได้ทั้งหมด และเปิดปฏิทินข่าวได้ทุกวัน", "Pro searches the full archive and opens the news calendar for any day")}</span>
            <span style={{ alignSelf: "flex-start", marginTop: 6, height: 44, padding: "0 20px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontWeight: 700, lineHeight: "44px" }}>{t("ทดลองฟรี 15 วัน", "Try free for 15 days")}</span>
          </Link>
        </>
      )}
    </>
  );
}
