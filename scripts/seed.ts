/**
 * Seed reference data and first-launch sample content.
 *
 *   npx tsx --env-file=.env.local scripts/seed.ts            # categories, topics, settings, market, sample news + wraps
 *   npx tsx --env-file=.env.local scripts/seed.ts --no-demo  # reference data only
 *   npx tsx --env-file=.env.local scripts/seed.ts --admin you@example.com   # invite the first Super Admin
 *
 * Sample news and wraps are fictional and marked is_demo = true. Remove them from
 * /admin/settings ("ลบข้อมูลตัวอย่าง") once the real pipeline is publishing.
 * Safe to re-run: every write is an upsert.
 */
import { createClient } from "@supabase/supabase-js";
import topicsRaw from "../data/topics.json";
import sample from "../data/sample-news.json";
import { WRAPS } from "../lib/wraps";
import { DEFAULT_SETTINGS } from "../lib/server/settings-defaults";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
const db = createClient(url, key, { auth: { persistSession: false } });

const args = process.argv.slice(2);
const withDemo = !args.includes("--no-demo");
const adminEmail = args.includes("--admin") ? args[args.indexOf("--admin") + 1] : null;

const CATEGORY_META = [
  { id: "banking", th: "ธนาคารและระบบการเงิน", description: "ดอกเบี้ย สภาพคล่อง และระบบชำระเงิน" },
  { id: "credit", th: "สินเชื่อและการระดมทุน", description: "สินเชื่อ หนี้ และการระดมทุนของบริษัท" },
  { id: "markets", th: "ตลาดทุนและการลงทุน", description: "หุ้น ตราสารหนี้ กองทุน และสินทรัพย์ดิจิทัล" },
  { id: "trade", th: "การเงินระหว่างประเทศและการค้า", description: "ค่าเงิน การค้า และการเงินข้ามประเทศ" },
  { id: "corporate", th: "การเงินธุรกิจ", description: "บัญชี ภาษี และการควบรวมกิจการ" },
  { id: "insurance", th: "ประกันภัยและความเสี่ยง", description: "ประกันภัย ความเสี่ยง และอันดับเครดิต" },
  { id: "personal", th: "การเงินส่วนบุคคล", description: "การออม สินเชื่อครัวเรือน และการเกษียณ" },
  { id: "economy", th: "เศรษฐกิจและกฎระเบียบ", description: "เศรษฐกิจมหภาค นโยบายการคลัง และกฎเกณฑ์" },
];

const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

async function must<T>(p: PromiseLike<{ error: unknown; data?: T }>, what: string) {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${JSON.stringify(error)}`);
}

async function main() {
  const categories = topicsRaw.map((g, i) => ({
    id: CATEGORY_META[i].id,
    name: g.group,
    name_th: CATEGORY_META[i].th,
    description: CATEGORY_META[i].description,
    slots: ["06:00", "18:00"],
    sort: i,
  }));
  await must(db.from("news_categories").upsert(categories, { onConflict: "id", ignoreDuplicates: true }), "categories");

  const topics = topicsRaw.flatMap((g, i) => g.topics.map((name, j) => ({ id: slug(name), category_id: CATEGORY_META[i].id, name, sort: i * 10 + j })));
  await must(db.from("topics").upsert(topics, { onConflict: "id", ignoreDuplicates: true }), "topics");
  const topicCategory = new Map(topics.map((t) => [t.name, t.category_id]));

  await must(db.from("app_settings").upsert({ id: 1, data: DEFAULT_SETTINGS }, { onConflict: "id", ignoreDuplicates: true }), "settings");

  await must(
    db.from("market_quotes").upsert(
      sample.market.map((m, i) => ({ symbol: slug(m.name) || `q${i}`, name: m.name, value: m.value, change: m.change, sort: i })),
      { onConflict: "symbol", ignoreDuplicates: true },
    ),
    "market",
  );

  if (withDemo) {
    const minutesAgo = [42, 58, 75, 96, 640, 690, 720, 1400, 1460];
    const rows = (sample.news as any[]).map((n, i) => {
      const published = new Date(Date.now() - (minutesAgo[i] ?? 60) * 60_000).toISOString();
      return {
        id: n.id,
        original_title: n.title,
        original_lang: n.translatedFrom === "en" ? "en" : "th",
        category_id: topicCategory.get(n.category) ?? "banking",
        topic: n.category,
        topics: [n.category],
        headline: n.title,
        teaser: n.teaser ?? n.title,
        summary: n.summary ?? [{ text: n.title, refs: [1] }],
        key_points: n.keyPoints ?? [],
        sources: n.sources ?? [],
        pro: n.pro ?? null,
        art: n.art,
        importance: n.importance,
        translated_from: n.translatedFrom ?? null,
        read_minutes: n.readMinutes ?? 3,
        status: "published",
        round_date: n.round.date,
        round_slot: n.round.slot,
        summarized_at: published,
        published_at: published,
        model: "sample",
        is_demo: true,
      };
    });
    await must(db.from("news_items").upsert(rows, { onConflict: "id", ignoreDuplicates: true }), "demo news");

    const wrapRows = [
      { period: "weekly", range_start: "2026-11-30", range_end: "2026-12-06", data: WRAPS.weekly, is_demo: true },
      { period: "monthly", range_start: "2026-11-01", range_end: "2026-11-30", data: WRAPS.monthly, is_demo: true },
    ];
    await must(db.from("wraps").upsert(wrapRows, { onConflict: "period,range_start", ignoreDuplicates: true }), "demo wraps");
  }

  if (adminEmail) {
    await must(
      db.from("admin_users").upsert({ email: adminEmail.toLowerCase(), name: adminEmail.split("@")[0], role: "super", status: "invited" }, { onConflict: "email" }),
      "admin",
    );
    console.log(`Invited ${adminEmail} as Super Admin. Sign in at /admin/login with that Google account.`);
  }
  console.log("Seed complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
