import Link from "next/link";
import { Clock, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { greeting, thaiLongDate } from "@/lib/format";
import type { Session } from "@/lib/session";
import { PageHeader } from "../PageHeader";
import { WrapBanners } from "../WrapBanners";
import { HomeNews } from "./HomeNews";
import { MarketPanel } from "@/components/ui/MarketPanel";
import { AdCard } from "@/components/ui/AdCard";
import { Card, CardTitle } from "@/components/ui/Card";

const NEXT_WEEK = [
  { d: "10", mo: "ธ.ค.", t: "CPI สหรัฐฯ เดือนพฤศจิกายน" },
  { d: "11", mo: "ธ.ค.", t: "ECB ประชุมนโยบายการเงิน" },
  { d: "12", mo: "ธ.ค.", t: "ตัวเลขส่งออกไทย" },
];

export async function HomePage({ session }: { session: Session }) {
  const round = await api.getLatestRound();
  const [news, market, brief, wrap] = await Promise.all([api.getNews({ round, plan: session.plan, topics: session.topics }), api.getMarket(), api.getBrief(round, session.plan), api.getWrap("weekly")]);
  const free = session.plan === "free";
  const lead = brief.storyId ? { id: brief.storyId } : news[0];
  const upcoming = wrap?.next?.length ? wrap.next.slice(0, 3).map((e) => ({ d: e.d, mo: e.mo, t: e.t })) : NEXT_WEEK;
  return (
    <>
      <PageHeader eyebrow={thaiLongDate()} title={`${greeting()}, ${session.nickname}`} />
      <WrapBanners />
      <div className="fq-cols">
        <div style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          <section aria-label="Daily Brief" style={{ padding: 24, borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,.98), rgba(255,255,255,.78))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 16px 36px rgba(35,60,120,.10)", display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(232,123,53,.14)", color: "#B4561A", fontSize: 13, fontWeight: 700 }}>
                <Sparkles size={13} fill="currentColor" aria-hidden="true" />
                Daily Brief
              </span>
              <span style={{ fontSize: 13, color: "#5B6476" }}>รอบ {round.slot}, {news.length} ข่าว</span>
            </span>
            <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 28, lineHeight: 1.3, fontWeight: 700 }}>{brief.title}</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.7, color: "#33405A", maxWidth: 640 }}>{brief.body}</p>
            <span style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <Link href={lead ? `/story/${lead.id}` : "/news"} style={{ height: 44, padding: "0 20px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 15, fontWeight: 700, lineHeight: "44px", textDecoration: "none" }}>อ่านสรุปฉบับเต็ม</Link>
              <span style={{ fontSize: 13, color: "#6B768C" }}>อ่าน 3 นาที</span>
            </span>
          </section>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>ข่าวรอบ {round.slot}</h2>
              <span style={{ fontSize: 14, color: "#5B6476" }}>{news.length} ข่าว เรียงตามความสำคัญ</span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 32, padding: "0 12px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", fontSize: 13, color: "#5B6476" }}>
              <Clock size={14} aria-hidden="true" />
              รอบถัดไป {round.slot === "18:00" ? "06:00" : "18:00"}
            </span>
          </div>
          <HomeNews news={news} topics={session.topics} />
          <Link href="/news" style={{ alignSelf: "center", height: 44, padding: "0 22px", borderRadius: 999, border: "1px solid rgba(35,60,120,.2)", background: "#FFFFFF", color: "#233C78", fontSize: 15, fontWeight: 700, lineHeight: "42px", textDecoration: "none" }}>ดูข่าวทั้งหมดในรอบนี้</Link>
          {free && (
            <div className="fq-only-tablet">
              <AdCard />
            </div>
          )}
        </div>
        <aside style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          <MarketPanel market={market} />
          {free && (
            <div className="fq-only-desktop">
              <AdCard />
            </div>
          )}
          <Card aria-label="จับตาสัปดาห์หน้า">
            <CardTitle style={{ marginBottom: 6 }}>จับตาสัปดาห์หน้า</CardTitle>
            {upcoming.map((e) => (
              <div key={e.d} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(15,27,51,.06)" }}>
                <span style={{ flex: "none", width: 46, height: 46, borderRadius: 14, background: "rgba(35,60,120,.08)", color: "#233C78", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.1 }}>
                  <b style={{ fontFamily: "var(--font-display)", fontSize: 17 }}>{e.d}</b>
                  <span style={{ fontSize: 11 }}>{e.mo}</span>
                </span>
                <span style={{ fontSize: 14, lineHeight: 1.5, fontWeight: 600 }}>{e.t}</span>
              </div>
            ))}
            <Link href="/news/calendar" style={{ display: "inline-block", marginTop: 12, fontSize: 14, fontWeight: 700, color: "#233C78" }}>ดูปฏิทินทั้งหมด</Link>
          </Card>
        </aside>
      </div>
    </>
  );
}
