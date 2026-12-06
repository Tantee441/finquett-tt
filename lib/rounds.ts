import type { NewsItem, Round } from "./api/types";

/** "วันนี้ รอบ 18:00" / "เมื่อวาน รอบ 06:00" / "3 ธ.ค. รอบ 18:00" relative to the demo day (5 Dec 2026). */
export function roundLabel(r: Round, today = "2026-12-05") {
  const day = Number(r.date.slice(8, 10));
  const t = Number(today.slice(8, 10));
  const prefix = r.date === today ? "วันนี้" : t - day === 1 ? "เมื่อวาน" : `${day} ธ.ค.`;
  return `${prefix} รอบ ${r.slot}`;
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
