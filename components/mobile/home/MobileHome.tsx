import Link from "next/link";
import { ArrowRight, Bell, Search, Sparkles } from "lucide-react";
import type { MarketQuote, NewsItem, Round } from "@/lib/api/types";
import type { Session } from "@/lib/session";
import type { Brief } from "@/lib/api/brief";
import type { WrapData } from "@/lib/wraps";
import { greeting, localizeMeta } from "@/lib/format";
import { getLang, getT } from "@/lib/lang-server";
import { api } from "@/lib/api";
import { MAd, mIconBtn } from "../MobileParts";
import { MHomeFeed } from "./MHomeFeed";
import { MWrapCards } from "./MWrapCards";

const SPARK = ["M2 22 L18 18 L32 20 L48 12 L62 15 L78 9 L94 11 L118 4", "M2 8 L18 10 L32 7 L48 14 L62 12 L78 18 L94 16 L118 22", "M2 18 L18 20 L32 14 L48 16 L62 10 L78 12 L94 8 L118 9", "M2 6 L18 9 L32 8 L48 13 L62 17 L78 15 L94 21 L118 24"];

export async function MobileHome({ session, round, news, hero, market, brief, wraps }: { session: Session; round: Round; news: NewsItem[]; hero: NewsItem | null; market: MarketQuote[]; brief: Brief; wraps: { weekly: WrapData | null; monthly: WrapData | null } }) {
  const lang = await getLang();
  const t = await getT();
  const unread = ((await api.getNotifications(session.userId)) ?? []).some((n) => !n.read);
  const free = session.plan === "free";
  const lead = brief.storyId ? { id: brief.storyId } : news[0];
  return (
    <>
      <header style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, padding: "18px 20px 10px" }}>
        <Link href="/profile" aria-label={t("โปรไฟล์", "Profile")} style={{ flex: "none", width: 44, height: 44, borderRadius: 999, background: "linear-gradient(135deg, #E87B35, #233C78)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16, color: "#FFFFFF", textDecoration: "none" }}>
          {session.nickname.slice(0, 1)}
        </Link>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{greeting(undefined, lang)}</span>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700 }}>{session.nickname}</h1>
        </div>
        <Link href="/news#search" aria-label={t("ค้นหา", "Search")} style={mIconBtn}>
          <Search size={20} aria-hidden="true" />
        </Link>
        <Link href="/notifications" aria-label={unread ? t("การแจ้งเตือน มีรายการใหม่", "Notifications, new items") : t("การแจ้งเตือน", "Notifications")} style={mIconBtn}>
          <Bell size={20} aria-hidden="true" />
          {unread && <span style={{ position: "absolute", top: 10, right: 11, width: 8, height: 8, borderRadius: 999, background: "#E87B35" }} />}
        </Link>
      </header>

      <MWrapCards weekly={wraps.weekly} monthly={wraps.monthly} />

      <section aria-label="Daily Brief" style={{ position: "relative", margin: "16px 16px 0", padding: 22, borderRadius: 30, background: "linear-gradient(160deg, rgba(255,255,255,.96), rgba(255,255,255,.72))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 18px 40px rgba(35,60,120,.12)", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(232,123,53,.14)", color: "#B4561A", fontSize: 13, fontWeight: 600 }}>
            <Sparkles size={13} fill="currentColor" aria-hidden="true" />
            Daily Brief
          </span>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{t(`รอบ ${round.slot}, ${brief.count} ข่าว`, `${round.slot} round, ${brief.count} stories`)}</span>
        </div>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 26, lineHeight: 1.3, fontWeight: 700 }}>{brief.title}</h2>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#3E4A63" }}>{brief.body}</p>
        {lead && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 4 }}>
          <Link href={`/story/${lead.id}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 48, padding: "0 22px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 15, fontWeight: 700, textDecoration: "none", boxShadow: "0 8px 22px rgba(232,123,53,.35)" }}>
            {t("อ่านสรุปฉบับเต็ม", "Read the full brief")}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{t("อ่าน 3 นาที", "3 min read")}</span>
        </div>
        )}
      </section>

      {market.length > 0 && (
      <section aria-label={t("ตลาดวันนี้", "Markets today")} style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, margin: "12px 16px 0" }}>
        {market.map((m, i) => {
          const up = m.change.startsWith("+");
          const col = up ? "#15803D" : "#B91C1C";
          return (
            <div key={m.name} style={{ padding: "14px 14px 12px", borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, color: "#5B6476" }}>
                {localizeMeta(m.name, lang)}
                <span style={{ padding: "1px 8px", borderRadius: 999, background: up ? "rgba(21,128,61,.10)" : "rgba(185,28,28,.08)", color: col, fontSize: 12, fontWeight: 600 }}>{m.change}</span>
              </span>
              <b style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{m.value}</b>
              <svg viewBox="0 0 120 26" width="100%" height="26" aria-hidden="true" preserveAspectRatio="none">
                <path d={SPARK[i % 4]} fill="none" stroke={col} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          );
        })}
      </section>
      )}
      {free && (
        <div style={{ position: "relative", margin: "14px 16px 0" }}>
          <MAd />
        </div>
      )}
      <MHomeFeed news={news} hero={hero} round={round} topics={session.topics} />
    </>
  );
}
