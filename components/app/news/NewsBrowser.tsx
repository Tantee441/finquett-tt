"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, Clock, Lock, Search } from "lucide-react";
import type { NewsItem, Plan } from "@/lib/api/types";
import { groupByRound, roundLabel } from "@/lib/rounds";
import { shortDate } from "@/lib/story";
import { useLang } from "@/components/LangProvider";
import { makeT } from "@/lib/i18n";
import { ChipRow } from "@/components/ui/Chips";
import { NewsListItem } from "@/components/ui/NewsListItem";
import { MiniCalendar, monthTitle } from "@/components/ui/MiniCalendar";
import { AdCard } from "@/components/ui/AdCard";
import { ProPromo } from "../ProPromo";

const CATS = [
  { key: "all", label: "ทุกหัวข้อที่ติดตาม", en: "All followed topics" },
  { key: "Central Banking", label: "Central Banking" },
  { key: "Stock Market", label: "Stock Market" },
  { key: "Digital Assets & Crypto", label: "Crypto" },
];

/** Latest date on or before `today` that has stories, else today. */
function latestDay(today: string, counts: Record<string, number>) {
  return Object.keys(counts).filter((d) => d <= today && counts[d] > 0).sort().pop() ?? today;
}

export function NewsBrowser({ news, plan, initialQ, today, counts }: { news: NewsItem[]; plan: Plan; initialQ: string; today: string; counts: Record<string, number> }) {
  const lang = useLang();
  const t = makeT(lang);
  const cats = CATS.map((c) => ({ key: c.key, label: c.en ? t(c.label, c.en) : c.label }));
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState("all");
  const [day, setDay] = useState(() => latestDay(today, counts));
  const free = plan === "free";

  const groups = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = news.filter((n) => (s ? true : n.round.date === day) && (cat === "all" || n.category === cat) && (!s || (n.title + n.category + (n.teaser ?? "")).toLowerCase().includes(s)));
    return groupByRound(list);
  }, [news, q, cat, day]);

  return (
    <>
      <header style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 16 }}>
        <h1 style={{ flex: "1 1 200px", margin: 0, fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700 }}>News</h1>
        <Link href="/news/calendar" className="fq-only-tablet" aria-label={t("ปฏิทินข่าว", "News calendar")} style={{ width: 48, height: 48, borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", color: "#233C78", textAlign: "center", lineHeight: "54px" }}>
          <CalendarDays size={20} strokeWidth={1.8} aria-hidden="true" style={{ display: "inline" }} />
        </Link>
      </header>
      <form role="search" onSubmit={(e) => e.preventDefault()} style={{ display: "flex", alignItems: "center", gap: 12, height: 56, padding: "0 20px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", boxShadow: "0 8px 22px rgba(35,60,120,.08)", color: "#5B6476" }}>
        <Search size={20} strokeWidth={1.8} aria-hidden="true" />
        <label htmlFor="news-q" className="fq-sr">{t("ค้นหาข่าว", "Search news")}</label>
        <input id="news-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(`ค้นหาข่าว บริษัท หรือหัวข้อ${free ? " ใน 7 วันล่าสุด" : ""}`, `Search news, companies or topics${free ? " in the last 7 days" : ""}`)} style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: "inherit", fontSize: 17, color: "#0F1B33" }} />
      </form>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", margin: "14px 0 6px" }}>
        <ChipRow options={cats} value={cat} onChange={setCat} label={t("กรองตามหัวข้อ", "Filter by topic")} />
        <span style={{ flex: 1 }} />
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "#5B6476" }}>
          <Clock size={14} aria-hidden="true" />
          {t("อัปเดตทุกวัน 06:00 และ 18:00 หัวข้อละไม่เกิน 5 ข่าว", "Updated daily at 06:00 and 18:00, up to 5 stories per topic")}
        </span>
      </div>
      <div className="fq-cols">
        <div style={{ minWidth: 0 }} aria-live="polite">
          {groups.map((g) => (
            <section key={`${g.round.date}${g.round.slot}`}>
              <h2 style={{ display: "flex", alignItems: "baseline", gap: 10, margin: "22px 0 12px", fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>
                {roundLabel(g.round, lang)}
                <span style={{ fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: 400, color: "#5B6476" }}>{t(`${g.items.length} ข่าว`, `${g.items.length} stories`)}</span>
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {g.items.map((n) => (
                  <NewsListItem key={n.id} n={n} />
                ))}
              </div>
            </section>
          ))}
          {groups.length === 0 && (
            <div style={{ marginTop: 22, padding: 32, borderRadius: 24, border: "1.5px dashed #C3CAD6", textAlign: "center", display: "flex", flexDirection: "column", gap: 6 }}>
              <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>{q ? t("ไม่พบข่าวใน 7 วันล่าสุด", "No news found in the last 7 days") : t(`ยังไม่มีข่าวของวันที่ ${shortDate(day)}`, `No news on ${shortDate(day, "en")}`)}</b>
              <span style={{ fontSize: 14, color: "#5B6476" }}>{q ? (free ? t("ลองคำที่สั้นลง หรือค้นย้อนหลังได้ทั้งหมดใน Pro", "Try a shorter term, or search the full archive with Pro") : t("ลองคำที่สั้นลง หรือเลือกหัวข้ออื่น", "Try a shorter term or another topic")) : t("เลือกวันอื่นในปฏิทิน", "Pick another day on the calendar")}</span>
            </div>
          )}
          {free && (
            <div className="fq-only-tablet" style={{ marginTop: 18 }}>
              <AdCard />
            </div>
          )}
        </div>
        <aside className="fq-only-desktop" style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0, marginTop: 22 }}>
          <section aria-label={t("ปฏิทินข่าว", "News calendar")} style={{ padding: 18, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700 }}>
                <Link href="/news/calendar" style={{ color: "inherit", textDecoration: "none" }}>{t("ปฏิทินข่าว", "News calendar")}</Link>
              </h2>
              <span style={{ fontSize: 13, color: "#5B6476" }}>{monthTitle(today, lang)}</span>
            </div>
            <MiniCalendar
              today={today}
              counts={counts}
              value={day}
              onPick={(d) => {
                setDay(d);
                setQ("");
              }}
            />
            {free && (
              <p style={{ margin: "12px 0 0", display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6B768C" }}>
                <Lock size={13} aria-hidden="true" />
                {t("ผู้ใช้ Free ดูย้อนหลังได้ 7 วัน", "Free members can look back 7 days")}
              </p>
            )}
          </section>
          {free && <AdCard />}
          {free && <ProPromo title={t("ค้นหาข่าวเก่ากว่า 7 วัน", "Search news older than 7 days")} body={t("Pro ค้นย้อนหลังได้ทั้งหมด และเปิดปฏิทินข่าวได้ทุกวัน", "Pro searches the full archive and opens the news calendar for any day")} />}
        </aside>
      </div>
    </>
  );
}
