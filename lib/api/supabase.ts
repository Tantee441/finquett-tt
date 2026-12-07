import "server-only";
// Supabase adapter: same surface as ./mock.ts, reading published rows from Postgres.
// Pro content is removed here for free members, so it never reaches their browser (HANDOFF §6.1).
import { cache } from "react";
import { db, ok } from "@/lib/supabase/server";
import { currentRound, bkkDate } from "@/lib/server/time";
import { getSettings } from "@/lib/server/settings";
import type { WrapData } from "@/lib/wraps";
import { getLang } from "@/lib/lang-server";
import type { Lang } from "@/lib/i18n";
import type { MarketQuote, NewsItem, NotificationItem, Plan, ProContent, Round, Slot, TopicGroup } from "./types";

interface NewsRow {
  id: string;
  topic: string | null;
  category_id?: string | null;
  headline: string;
  original_title: string;
  teaser: string;
  summary: { text: string; refs: number[] }[];
  key_points: string[];
  sources: NewsItem["sources"];
  pro: ProContent | null;
  art: NewsItem["art"];
  importance: 1 | 2 | 3;
  translated_from: string | null;
  read_minutes: number;
  round_date: string;
  round_slot: Slot;
  published_at: string | null;
  /** English version (pipeline writes it with the Thai one); list queries select only headline/teaser. */
  en?: { headline?: string; teaser?: string; summary?: { text: string; refs: number[] }[]; key_points?: string[]; pro?: ProContent | null } | null;
  en_headline?: string | null;
  en_teaser?: string | null;
}

const COLS = "id,topic,headline,original_title,teaser,summary,key_points,sources,pro,art,importance,translated_from,read_minutes,round_date,round_slot,published_at,en";
const LIST_COLS = "id,topic,category_id,headline,original_title,teaser,art,importance,translated_from,read_minutes,round_date,round_slot,published_at,pro,en_headline:en->>headline,en_teaser:en->>teaser,en_pro:en->pro";

/** In English, swap in the English text where the pipeline wrote it (older stories stay Thai). */
function localize(r: NewsRow & { en_pro?: ProContent | null }, lang: Lang): NewsRow {
  if (lang !== "en") return r;
  const headline = r.en?.headline || r.en_headline;
  if (!headline) return r;
  return {
    ...r,
    headline,
    teaser: r.en?.teaser || r.en_teaser || r.teaser,
    summary: r.en?.summary?.length ? r.en.summary : r.summary,
    key_points: r.en?.key_points?.length ? r.en.key_points : r.key_points,
    pro: r.en?.pro ?? r.en_pro ?? r.pro,
    translated_from: null,
  };
}

function toItem(raw: NewsRow, plan: Plan, full: boolean, lang: Lang = "th"): NewsItem {
  const r = localize(raw, lang);
  const counts = { facts: r.pro?.facts?.length ?? 0, timeline: r.pro?.timeline?.length ?? 0 };
  const item: NewsItem = {
    id: r.id,
    round: { date: r.round_date, slot: r.round_slot },
    category: r.topic ?? "",
    group: r.category_id ?? undefined,
    importance: r.importance,
    art: r.art,
    title: r.headline || r.original_title,
    teaser: r.teaser || r.headline || r.original_title,
    translatedFrom: r.translated_from ?? undefined,
    readMinutes: r.read_minutes,
    minutesAgo: r.published_at ? Math.max(1, Math.round((Date.now() - Date.parse(r.published_at)) / 60000)) : undefined,
    proCounts: counts,
    pro: plan === "pro" ? r.pro : null,
  };
  if (full) {
    item.summary = r.summary;
    item.keyPoints = r.key_points;
    item.sources = r.sources;
  }
  return item;
}

/** Oldest round date a plan may browse (free: N days of history). */
async function sinceFor(plan: Plan) {
  const s = await getSettings();
  const days = plan === "pro" ? s.limits.pro.historyDays : s.limits.free.historyDays;
  return days ? bkkDate(Date.now() - (days - 1) * 86400_000) : null;
}

const groups = cache(async (): Promise<TopicGroup[]> => {
  const [cats, topics] = await Promise.all([
    db().from("news_categories").select("id,name,name_th,sort").eq("enabled", true).order("sort"),
    db().from("topics").select("name,category_id,sort").eq("enabled", true).order("sort"),
  ]);
  const t = ok(topics, "topics") as { name: string; category_id: string }[];
  return (ok(cats, "categories") as { id: string; name: string; name_th: string }[]).map((c) => ({
    id: c.id,
    group: c.name,
    th: c.name_th,
    topics: t.filter((x) => x.category_id === c.id).map((x) => x.name),
  }));
});

export const supabaseApi = {
  async getRounds(): Promise<Round[]> {
    const rows = ok(
      await db().from("news_items").select("round_date,round_slot").eq("status", "published").order("round_date", { ascending: false }).order("round_slot", { ascending: false }).limit(400),
      "rounds",
    ) as { round_date: string; round_slot: Slot }[];
    const seen = new Set<string>();
    return rows.filter((r) => !seen.has(r.round_date + r.round_slot) && seen.add(r.round_date + r.round_slot)).map((r) => ({ date: r.round_date, slot: r.round_slot }));
  },

  /** Latest round that has published news (falls back to the clock's current round). */
  async getLatestRound(): Promise<Round> {
    const now = currentRound();
    const rows = ok(
      await db().from("news_items").select("round_date,round_slot").eq("status", "published").lte("round_date", now.date).order("round_date", { ascending: false }).order("round_slot", { ascending: false }).limit(5),
      "latest round",
    ) as { round_date: string; round_slot: Slot }[];
    const r = rows.find((x) => x.round_date < now.date || x.round_slot <= now.slot);
    return r ? { date: r.round_date, slot: r.round_slot } : now;
  },

  async getNews(opts: { round?: Round; category?: string; query?: string; plan: Plan; topics?: string[]; ids?: string[] }): Promise<NewsItem[]> {
    const lang = await getLang();
    let q = db().from("news_items").select(LIST_COLS).eq("status", "published");
    if (opts.round) q = q.eq("round_date", opts.round.date).eq("round_slot", opts.round.slot);
    if (opts.category && opts.category !== "all") q = q.eq("topic", opts.category);
    if (opts.topics?.length) q = q.in("category_id", opts.topics);
    if (opts.ids) q = q.in("id", opts.ids.length ? opts.ids : ["-"]);
    if (opts.query) {
      const s = opts.query.replace(/[%,()]/g, " ").trim();
      if (s) q = q.or(`headline.ilike.%${s}%,teaser.ilike.%${s}%,topic.ilike.%${s}%,en->>headline.ilike.%${s}%,en->>teaser.ilike.%${s}%`);
    }
    const since = opts.ids ? null : await sinceFor(opts.plan);
    if (since) q = q.gte("round_date", since);
    const rows = ok(await q.order("round_date", { ascending: false }).order("round_slot", { ascending: false }).order("importance", { ascending: false }).order("published_at", { ascending: false }).limit(500), "news") as unknown as NewsRow[];
    // At most 5 stories per topic per round (HANDOFF §6.2).
    const per = new Map<string, number>();
    return rows
      .filter((r) => {
        const k = `${r.round_date}${r.round_slot}${r.topic}`;
        const n = per.get(k) ?? 0;
        per.set(k, n + 1);
        return n < 5;
      })
      .map((r) => toItem(r, opts.plan, false, lang));
  },

  async getStory(id: string, plan: Plan): Promise<NewsItem | null> {
    const row = ok(await db().from("news_items").select(COLS).eq("id", id).eq("status", "published").maybeSingle(), "story") as NewsRow | null;
    return row ? toItem(row, plan, true, await getLang()) : null;
  },

  async getRelated(id: string, plan: Plan, limit = 3): Promise<NewsItem[]> {
    const lang = await getLang();
    const base = ok(await db().from("news_items").select("topic,round_date").eq("id", id).maybeSingle(), "related") as { topic: string; round_date: string } | null;
    let q = db().from("news_items").select(LIST_COLS).eq("status", "published").neq("id", id);
    if (base?.topic) q = q.or(`topic.eq.${base.topic.replace(/[,()]/g, " ")},importance.gte.2`);
    const rows = ok(await q.order("published_at", { ascending: false }).limit(limit * 3), "related") as unknown as NewsRow[];
    return rows
      .sort((a, b) => Number(b.topic === base?.topic) - Number(a.topic === base?.topic))
      .slice(0, limit)
      .map((r) => toItem(r, plan, false, lang));
  },

  async getMarket(): Promise<MarketQuote[]> {
    const rows = ok(await db().from("market_quotes").select("name,value,change").order("sort"), "market") as MarketQuote[];
    return rows;
  },

  async getTopicGroups(): Promise<TopicGroup[]> {
    return groups();
  },

  /** Lead line for the round (written by the pipeline; falls back to the top story). */
  async getBrief(round: Round, plan: Plan): Promise<{ title: string; body: string; storyId: string | null; count: number }> {
    const [brief, news] = await Promise.all([
      db().from("round_briefs").select("title,body,en").eq("round_date", round.date).eq("round_slot", round.slot).maybeSingle(),
      this.getNews({ round, plan }),
    ]);
    const lead = news[0];
    const en = (await getLang()) === "en";
    const b = (en ? (brief.data?.en as { title?: string; body?: string } | null) : null) ?? brief.data;
    return {
      title: b?.title ?? lead?.title ?? (en ? "No news in this round yet" : "ยังไม่มีข่าวในรอบนี้"),
      body: b?.body ?? lead?.teaser ?? "",
      storyId: lead?.id ?? null,
      count: news.length,
    };
  },

  async getWrap(period: "weekly" | "monthly"): Promise<WrapData | null> {
    const row = ok(await db().from("wraps").select("data").eq("period", period).eq("published", true).order("range_start", { ascending: false }).limit(1).maybeSingle(), "wrap") as { data: WrapData } | null;
    return row?.data ?? null;
  },

  /** Published stories per Bangkok date for the last ~4 months (calendar dots). */
  async getDayCounts(topics?: string[]): Promise<{ counts: Record<string, number>; today: string }> {
    let q = db().from("news_items").select("round_date").eq("status", "published").gte("round_date", bkkDate(Date.now() - 120 * 86400_000));
    if (topics?.length) q = q.in("category_id", topics);
    const rows = ok(await q.limit(20000), "day counts") as { round_date: string }[];
    const counts: Record<string, number> = {};
    for (const r of rows) counts[r.round_date] = (counts[r.round_date] ?? 0) + 1;
    return { counts, today: bkkDate() };
  },

  async getNotifications(userId: string): Promise<NotificationItem[]> {
    const rows = ok(await db().from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50), "notifications") as {
      id: string; kind: NotificationItem["kind"]; title: string; body: string; href: string; created_at: string; read_at: string | null;
    }[];
    return rows.map((r) => ({ id: r.id, kind: r.kind, title: r.title, body: r.body, href: r.href, at: r.created_at, read: !!r.read_at }));
  },
};
