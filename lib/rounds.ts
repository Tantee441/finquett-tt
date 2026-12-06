import type { NewsItem, Round } from "./api/types";
import { monthShort } from "./format";
import type { Lang } from "./i18n";

const BKK_TODAY = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
const LIVE = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

/** "วันนี้ รอบ 18:00" / "เมื่อวาน รอบ 06:00" / "3 ธ.ค. รอบ 18:00" (mock: relative to the demo day, 5 Dec 2026). */
export function roundLabel(r: Round, lang: Lang = "th", today = LIVE ? BKK_TODAY() : "2026-12-05") {
  const diff = Math.round((Date.parse(today) - Date.parse(r.date)) / 86400000);
  const day = Number(r.date.slice(8, 10));
  const en = lang === "en";
  const prefix = diff === 0 ? (en ? "Today" : "วันนี้") : diff === 1 ? (en ? "Yesterday" : "เมื่อวาน") : `${day} ${monthShort(Number(r.date.slice(5, 7)) - 1, lang)}`;
  return en ? `${prefix}, ${r.slot} round` : `${prefix} รอบ ${r.slot}`;
}

export function groupByRound(list: NewsItem[]) {
  const map = new Map<string, { round: Round; items: NewsItem[] }>();
  for (const n of list) {
    const k = `${n.round.date} ${n.round.slot}`;
    if (!map.has(k)) map.set(k, { round: n.round, items: [] });
    map.get(k)!.items.push(n);
  }
  return [...map.values()]
    .sort((a, b) => (`${b.round.date} ${b.round.slot}` > `${a.round.date} ${a.round.slot}` ? 1 : -1))
    .map((g) => ({ ...g, items: g.items.sort((a, b) => b.importance - a.importance) }));
}
