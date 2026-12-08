import "server-only";
// The automatic news pipeline: fetch RSS -> summarize in Thai with Gemini -> place on the category's
// next slot (or hold for review) -> publish when the slot arrives -> round brief + notifications.
// Called by /api/cron/* and by admin actions. All writes use the service-role client.
import { z } from "zod";
import { db } from "@/lib/supabase/server";
import { nextSlotIso } from "@/lib/admin/format";
import { currentRound } from "@/lib/server/time";
import { logUsage } from "@/lib/server/ai";
import { geminiEnabled, geminiJSON, GEMINI_MODEL } from "@/lib/server/gemini";

const MAX_PER_TOPIC_PER_ROUND = 5;
/** Stories per round across all topics; extra low-importance stories are dropped, not pushed to later rounds. */
const MAX_PER_ROUND = Number(process.env.FQ_MAX_PER_ROUND) || 25;
/** Newest items taken from each feed per fetch, and how old a story may be. Both keep the AI bill down. */
const FEED_TAKE = Number(process.env.FQ_FEED_TAKE) || 10;
const MAX_AGE_MS = 24 * 3600_000;

/** Words of a headline, for spotting the same story reported twice. */
function titleWords(t: string) {
  return new Set(
    t
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}
function sameStory(a: Set<string>, b: Set<string>) {
  if (a.size < 3 || b.size < 3) return false;
  let common = 0;
  for (const w of a) if (b.has(w)) common++;
  return common / Math.min(a.size, b.size) >= 0.8;
}
const UA = "Mozilla/5.0 (compatible; FinquettNewsBot/1.0)";

// ------------------------------------------------------------------ fetch

type FeedItem = { title: string; link: string; body: string; image: string | null; publishedAt: string | null };

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");
}
const strip = (html: string) => decode(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tag = (xml: string, name: string) => xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"))?.[1] ?? "";

export function parseFeed(xml: string): FeedItem[] {
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
  return blocks
    .map((b) => {
      const link = decode(tag(b, "link")).trim() || b.match(/<link[^>]*href="([^"]+)"/i)?.[1] || decode(tag(b, "guid")).trim();
      const body = strip(tag(b, "content:encoded") || tag(b, "description") || tag(b, "summary") || tag(b, "content"));
      const image = b.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+)"/i)?.[1] ?? null;
      const date = decode(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date")).trim();
      return { title: strip(tag(b, "title")), link, body, image, publishedAt: date && !Number.isNaN(Date.parse(date)) ? new Date(date).toISOString() : null };
    })
    .filter((i) => i.title && /^https?:\/\//.test(i.link));
}

/** Normalized URL used to skip stories already in the table. */
export function dedupeKey(url: string) {
  try {
    const u = new URL(url);
    for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|ref$|cmp$)/i.test(k)) u.searchParams.delete(k);
    u.hash = "";
    return (u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, "") + (u.search || "")).toLowerCase();
  } catch {
    return url.toLowerCase();
  }
}

async function get(url: string, ms = 10_000) {
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "application/rss+xml, application/atom+xml, text/xml, text/html;q=0.8" }, signal: AbortSignal.timeout(ms), cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** Readable paragraphs of an article page, for feeds that only carry a teaser. */
async function articleText(url: string) {
  try {
    const html = await get(url, 8_000);
    const paras = (html.match(/<p[\s>][\s\S]*?<\/p>/gi) ?? []).map(strip).filter((p) => p.length > 60);
    return paras.join("\n\n").slice(0, 12_000);
  } catch {
    return "";
  }
}

export async function fetchSources(opts: { sourceId?: string } = {}) {
  let q = db().from("news_sources").select("id,name,feed_url,lang,default_category_id,status").not("feed_url", "is", null);
  q = opts.sourceId ? q.eq("id", opts.sourceId) : q.in("status", ["ok", "error"]);
  const { data: sources } = await q;
  let added = 0;
  let skipped = 0;
  const errors: string[] = [];
  // Headlines from the last 2 days: a story already fetched from another source is not summarized again.
  const { data: recent } = await db().from("news_items").select("original_title").gte("fetched_at", new Date(Date.now() - 2 * 86400_000).toISOString()).limit(5000);
  const seenTitles = (recent ?? []).map((r) => titleWords(r.original_title ?? ""));
  for (const s of sources ?? []) {
    try {
      const items = parseFeed(await get(s.feed_url!)).slice(0, FEED_TAKE);
      const keys = items.map((i) => dedupeKey(i.link));
      const { data: seen } = await db().from("news_items").select("dedupe_key").in("dedupe_key", keys);
      const known = new Set((seen ?? []).map((r) => r.dedupe_key));
      // Only recent stories: a feed's back catalogue is not news.
      const fresh = items.filter((i, n) => !known.has(keys[n]) && (!i.publishedAt || Date.now() - Date.parse(i.publishedAt) < MAX_AGE_MS));
      for (const i of fresh) {
        const words = titleWords(i.title);
        if (seenTitles.some((w) => sameStory(words, w))) {
          skipped++;
          continue;
        }
        seenTitles.push(words);
        const body = i.body.length > 600 ? i.body : [i.body, await articleText(i.link)].filter(Boolean).join("\n\n");
        const { error } = await db().from("news_items").insert({
          source_id: s.id,
          source_url: i.link,
          dedupe_key: dedupeKey(i.link),
          original_title: i.title.slice(0, 500),
          original_body: body.slice(0, 20_000),
          original_lang: s.lang,
          image_url: i.image,
          category_id: s.default_category_id,
          status: "fetched",
        });
        if (!error) added++;
      }
      await db().from("news_sources").update({ last_fetch_at: new Date().toISOString(), status: "ok", last_error: null }).eq("id", s.id);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      errors.push(`${s.name}: ${msg}`);
      await db().from("news_sources").update({ last_fetch_at: new Date().toISOString(), status: "error", last_error: msg.slice(0, 300) }).eq("id", s.id);
    }
  }
  return { added, skipped, errors };
}

// ------------------------------------------------------------------ summarize

const Pro = z.object({
  facts: z.array(z.object({ k: z.string(), v: z.string() })).describe("3-6 key figures from the article"),
  analysis: z.object({
    summary: z.string().describe("2-3 sentences of analysis"),
    impacts: z.array(z.object({ tag: z.enum(["positive", "negative", "longterm"]), text: z.string() })).describe("2-4 impacts for Thai readers"),
    watch: z.string().describe("what to watch next, one sentence"),
  }),
  timeline: z.array(z.object({ date: z.string().describe("YYYY-MM-DD"), text: z.string() })).describe("0-4 dated events mentioned in the article; empty if none"),
});

const English = z.object({
  headline: z.string().describe("English headline, plain and factual, at most 90 characters"),
  teaser: z.string().describe("one English sentence saying why it matters, at most 140 characters"),
  paragraphs: z.array(z.string()).describe("the same paragraphs in plain English, same order and facts"),
  key_points: z.array(z.string()).describe("the same key points in English"),
  pro: Pro.describe("the same pro section in English (same figures, dates and tags)"),
});

const Summary = z.object({
  relevant: z.boolean().describe("false if this is not finance/economy news a Thai reader would care about (ads, sports, gossip)"),
  headline: z.string().describe("Thai headline, plain and factual, at most 90 characters"),
  teaser: z.string().describe("one Thai sentence saying why it matters, at most 140 characters"),
  paragraphs: z.array(z.string()).describe("2-4 short Thai paragraphs, facts first, readable in under 3 minutes"),
  key_points: z.array(z.string()).describe("3-4 Thai bullet points, each under 100 characters"),
  topic: z.string().describe("exactly one name from the allowed topic list"),
  topics: z.array(z.string()).describe("1-3 names from the allowed topic list"),
  importance: z.number().int().describe("1 routine, 2 notable, 3 market-moving"),
  art: z.enum(["bank", "line", "globe", "bars", "shield", "coins"]).describe("bank: banks/central banks, line: markets/prices, globe: world/trade, bars: data/economy, shield: insurance/regulation, coins: personal money"),
  read_minutes: z.number().int(),
  pro: Pro.describe("Thai pro section: figures with Thai labels, Thai analysis and timeline"),
  en: English.describe("English version of headline, teaser, paragraphs, key_points and pro, for members reading in English"),
});

const SYSTEM = `คุณคือบรรณาธิการข่าวการเงินของ FINQUETT แอปสรุปข่าวการเงินสำหรับคนไทยทั่วไป
หน้าที่: อ่านข่าวต้นฉบับ (ไทยหรืออังกฤษ) แล้วเขียนสรุปภาษาไทยที่กระชับ เข้าใจได้ทันที อ่านจบใน 3 นาที

หลักการ
- ใช้เฉพาะข้อเท็จจริงจากต้นฉบับ ห้ามเติมตัวเลข ชื่อ หรือเหตุการณ์ที่ต้นฉบับไม่มี
- ภาษาไทยธรรมดา ประโยคสั้น ไม่ใช้ศัพท์เทคนิคโดยไม่อธิบาย ไม่ขายของ ไม่ให้คำแนะนำการลงทุน
- คงชื่อเฉพาะ (บริษัท ธนาคาร หน่วยงาน) ตามที่ใช้กันในไทย ตัวเลขใช้เลขอารบิก
- ส่วน pro (ตัวเลขสำคัญ การวิเคราะห์ ไทม์ไลน์) ต้องอ้างอิงจากต้นฉบับเช่นกัน ถ้าไม่มีข้อมูลให้ใส่น้อยลงหรือเว้นว่าง
- เลือก topic และ topics จากรายชื่อที่ให้เท่านั้น สะกดให้ตรงทุกตัวอักษร
- ช่อง en คือฉบับภาษาอังกฤษของเนื้อหาเดียวกัน (headline, teaser, paragraphs, key_points, pro) ภาษาอังกฤษเรียบง่าย ข้อเท็จจริงและตัวเลขตรงกับฉบับไทยทุกจุด`;

/** Summarize one fetched item and move it on: needs_review, scheduled, hidden (irrelevant) or summary_failed. */
export async function summarizeItem(id: string): Promise<string> {
  const { data: item } = await db().from("news_items").select("id,original_title,original_body,original_lang,source_id,source_url,category_id").eq("id", id).single();
  if (!item) throw new Error("ไม่พบข่าว");
  if (!geminiEnabled()) {
    await db().from("news_items").update({ status: "summary_failed", summary_error: "ยังไม่ได้ตั้ง GEMINI_API_KEY" }).eq("id", id);
    return "summary_failed";
  }
  const [{ data: cats }, { data: topics }, { data: src }] = await Promise.all([
    db().from("news_categories").select("id,name_th,slots,require_review"),
    db().from("topics").select("name,category_id").eq("enabled", true).order("sort"),
    item.source_id ? db().from("news_sources").select("name,url,require_review").eq("id", item.source_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const allowed = (topics ?? []).map((t) => t.name);
  try {
    const res = await geminiJSON(
      Summary,
      `${SYSTEM}\n\nรายชื่อหัวข้อที่เลือกได้:\n${allowed.join("\n")}`,
      `แหล่ง: ${src?.name ?? "-"}\nภาษา: ${item.original_lang}\nหัวข้อข่าว: ${item.original_title}\n\nเนื้อข่าว:\n${item.original_body || "(มีแค่หัวข้อ)"}`,
    ).catch(async (e: Error & { usage?: { input_tokens: number; output_tokens: number } }) => {
      if (e.usage) await logUsage("summary", GEMINI_MODEL, e.usage, { newsId: id });
      throw e;
    });
    await logUsage("summary", res.model, res.usage, { newsId: id });
    const out = res.data;
    if (!out.relevant) {
      await db().from("news_items").update({ status: "hidden", summary_error: "AI ประเมินว่าไม่ใช่ข่าวการเงิน", summarized_at: new Date().toISOString(), model: res.model }).eq("id", id);
      return "hidden";
    }
    const topic = allowed.includes(out.topic) ? out.topic : out.topics.find((t) => allowed.includes(t)) ?? null;
    const cat = topic ? (topics ?? []).find((t) => t.name === topic)?.category_id ?? item.category_id : item.category_id;
    const host = (() => {
      try {
        return new URL(item.source_url).host.replace(/^www\./, "");
      } catch {
        return "";
      }
    })();
    const row = {
      headline: out.headline,
      teaser: out.teaser,
      summary: out.paragraphs.map((text) => ({ text, refs: [1] })),
      key_points: out.key_points,
      sources: [{ ref: 1, name: src?.name ?? host, title: item.original_title, meta: host, url: item.source_url, logoUrl: null }],
      pro: out.pro,
      en: { headline: out.en.headline, teaser: out.en.teaser, summary: out.en.paragraphs.map((text) => ({ text, refs: [1] })), key_points: out.en.key_points, pro: out.en.pro },
      topic,
      topics: out.topics.filter((t) => allowed.includes(t)),
      category_id: cat,
      importance: Math.min(3, Math.max(1, out.importance)),
      art: out.art,
      read_minutes: Math.min(5, Math.max(1, out.read_minutes || 3)),
      translated_from: item.original_lang === "en" ? "อังกฤษ" : null,
      summarized_at: new Date().toISOString(),
      model: res.model,
      summary_error: null,
      draft_summary: "",
      draft_points: [],
    };
    const c = (cats ?? []).find((x) => x.id === cat);
    if (c?.require_review || src?.require_review) {
      await db().from("news_items").update({ ...row, status: "needs_review", scheduled_for: null, auto_scheduled: false }).eq("id", id);
      return "needs_review";
    }
    const when = await slotFor(c?.slots ?? ["06:00", "18:00"], topic, row.importance);
    if (!when) {
      await db().from("news_items").update({ ...row, status: "hidden", summary_error: "รอบข่าวเต็ม: ข่าวสำคัญกว่ามีครบแล้ว" }).eq("id", id);
      return "hidden";
    }
    const r = currentRound(Date.parse(when));
    await db().from("news_items").update({ ...row, status: "scheduled", scheduled_for: when, auto_scheduled: true, round_date: r.date, round_slot: r.slot }).eq("id", id);
    return "scheduled";
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await db().from("news_items").update({ status: "summary_failed", summary_error: msg.slice(0, 500) }).eq("id", id);
    return "summary_failed";
  }
}

/**
 * Next slot of the category with room: at most 5 per topic and MAX_PER_ROUND in all.
 * Important stories (2-3) may wait one more round; routine ones are dropped (null) when the
 * next round is full, so the queue never runs days ahead.
 */
async function slotFor(slots: string[], topic: string | null, importance: number): Promise<string | null> {
  let from = Date.now();
  const tries = importance >= 2 ? 2 : 1;
  for (let i = 0; i < tries; i++) {
    const when = nextSlotIso(slots, from);
    const r = currentRound(Date.parse(when));
    const inRound = () => db().from("news_items").select("id", { count: "exact", head: true }).eq("round_date", r.date).eq("round_slot", r.slot).in("status", ["scheduled", "published"]);
    const [{ count: total }, { count: same }] = await Promise.all([inRound(), topic ? inRound().eq("topic", topic) : Promise.resolve({ count: 0 })]);
    if ((same ?? 0) < MAX_PER_TOPIC_PER_ROUND) {
      if ((total ?? 0) < MAX_PER_ROUND) return when;
      // Round full: an important story takes the place of the least important one not yet published.
      const { data: weakest } = await db().from("news_items").select("id").eq("round_date", r.date).eq("round_slot", r.slot).eq("status", "scheduled").lt("importance", importance).order("importance").order("fetched_at").limit(1);
      if (weakest?.[0]) {
        await db().from("news_items").update({ status: "hidden", summary_error: "รอบข่าวเต็ม: ถูกแทนที่ด้วยข่าวที่สำคัญกว่า" }).eq("id", weakest[0].id);
        return when;
      }
    }
    from = Date.parse(when);
  }
  return null;
}

export async function summarizePending(limit = 10) {
  const { data } = await db().from("news_items").select("id").eq("status", "fetched").order("fetched_at").limit(limit);
  const out: Record<string, number> = {};
  for (const { id } of data ?? []) {
    const s = await summarizeItem(id);
    out[s] = (out[s] ?? 0) + 1;
  }
  return out;
}

// ------------------------------------------------------------------ publish

export async function publishDue() {
  const now = new Date().toISOString();
  const { data: due } = await db().from("news_items").select("id,scheduled_for").eq("status", "scheduled").lte("scheduled_for", now).limit(500);
  const rounds = new Map<string, { date: string; slot: "06:00" | "18:00" }>();
  for (const n of due ?? []) {
    const r = currentRound(Date.parse(n.scheduled_for));
    rounds.set(r.date + r.slot, r);
    await db().from("news_items").update({ status: "published", published_at: n.scheduled_for, round_date: r.date, round_slot: r.slot, updated_at: now }).eq("id", n.id);
  }
  for (const r of rounds.values()) await finishRound(r);
  return { published: due?.length ?? 0, rounds: [...rounds.values()] };
}

/** Once per round: write the brief, then tell members who follow its topics. */
async function finishRound(r: { date: string; slot: "06:00" | "18:00" }) {
  const { data: existing } = await db().from("round_briefs").select("id").eq("round_date", r.date).eq("round_slot", r.slot).maybeSingle();
  if (existing) return;
  const { data: news } = await db().from("news_items").select("headline,teaser,topic,category_id,importance").eq("status", "published").eq("round_date", r.date).eq("round_slot", r.slot).order("importance", { ascending: false }).limit(40);
  if (!news?.length) return;
  let title = news[0].headline;
  let body = news.slice(0, 3).map((n) => n.headline).join(" · ");
  let en: { title: string; body: string } | null = null;
  if (geminiEnabled()) {
    try {
      const res = await geminiJSON(
        z.object({ title: z.string(), body: z.string(), en: z.object({ title: z.string(), body: z.string() }).describe("the same title and body in plain English") }),
        "คุณเขียน Daily Brief ของ FINQUETT: title คือประโยคเดียวที่บอกเรื่องใหญ่ที่สุดของรอบ (ไม่เกิน 80 ตัวอักษร) body คือ 2 ประโยคสั้นที่เชื่อมเรื่องสำคัญของรอบนี้ ใช้เฉพาะข้อมูลจากหัวข่าวที่ให้ ภาษาไทยธรรมดา และใส่ฉบับภาษาอังกฤษของทั้งสองช่องใน en",
        news.map((n) => `- [${n.topic}] ${n.headline}: ${n.teaser}`).join("\n"),
      );
      await logUsage("summary", res.model, res.usage);
      ({ title, body, en } = res.data);
    } catch {
      /* keep the headline fallback */
    }
  }
  const { error } = await db().from("round_briefs").insert({ round_date: r.date, round_slot: r.slot, title, body, en });
  if (error) return; // another run got here first
  await notifyRound(r, news.map((n) => n.category_id).filter(Boolean) as string[], title, en?.title ?? title);
}

async function notifyRound(r: { date: string; slot: "06:00" | "18:00" }, categories: string[], title: string, titleEn: string) {
  const col = r.slot === "06:00" ? "am" : "pm";
  const [{ data: profiles }, { data: prefs }] = await Promise.all([
    db().from("profiles").select("id,topics,language").eq("registered", true).eq("status", "active").limit(100000),
    db().from("notification_prefs").select(`user_id,${col}`).eq(col, false),
  ]);
  const off = new Set((prefs ?? []).map((p: { user_id: string }) => p.user_id));
  const set = new Set(categories);
  const rows = (profiles ?? [])
    .filter((p) => !off.has(p.id))
    .map((p) => ({ p, n: (p.topics as string[]).filter((t) => set.has(t)).length }))
    .filter((x) => x.n > 0)
    .map(({ p, n }) =>
      p.language === "en"
        ? { user_id: p.id, kind: "round", title: `Your ${r.slot} news round is here · ${n} of your categories`, body: titleEn, href: "/news" }
        : { user_id: p.id, kind: "round", title: `สรุปข่าวรอบ ${r.slot} มาแล้ว · ${n} หมวดที่คุณติดตาม`, body: title, href: "/news" },
    );
  for (let i = 0; i < rows.length; i += 1000) await db().from("notifications").insert(rows.slice(i, i + 1000));
  return rows.length;
}

/** One cron tick: fetch (at most hourly), summarize a batch, publish what is due. */
export async function tick() {
  const { data: last } = await db().from("news_sources").select("last_fetch_at").order("last_fetch_at", { ascending: false, nullsFirst: false }).limit(1).maybeSingle();
  const fetched = !last?.last_fetch_at || Date.now() - Date.parse(last.last_fetch_at) > 55 * 60_000 ? await fetchSources() : null;
  const summarized = await summarizePending(Number(process.env.FQ_SUMMARY_BATCH || 10));
  const published = await publishDue();
  return { fetched, summarized, published };
}
