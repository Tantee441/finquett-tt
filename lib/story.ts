import type { NewsItem } from "./api/types";
import { TH_MONTHS_SHORT } from "./format";

export function shortDate(iso: string) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${TH_MONTHS_SHORT[m - 1]}`;
}

const IMPACT_LABEL = { positive: "ด้านบวก", negative: "ด้านลบ", longterm: "ระยะยาว" } as const;

/** Rows for the three Pro sections; null for free users (content never sent). */
export function proRows(n: NewsItem) {
  const p = n.pro;
  if (!p) return { facts: null, analysis: null, timeline: null };
  return {
    facts: p.facts,
    analysis: [{ k: "ภาพรวม", v: p.analysis.summary }, ...p.analysis.impacts.map((i) => ({ k: IMPACT_LABEL[i.tag], v: i.text })), { k: "ต้องติดตาม", v: p.analysis.watch }],
    timeline: p.timeline.map((t) => ({ k: shortDate(t.date), v: t.text })),
  };
}

export function suggestedAsks(n: NewsItem) {
  if (n.category === "Central Banking") return ["ข่าวนี้กระทบเงินบาทอย่างไร", "ถ้า Fed ไม่ลดดอกเบี้ย หุ้นไทยกลุ่มไหนได้ผล", "สรุปให้สั้นใน 3 บรรทัด"];
  if (n.category === "Stock Market") return ["หุ้นกลุ่มไหนน่าจับตาจากข่าวนี้", "ข่าวนี้เกี่ยวกับดอกเบี้ยไหม", "สรุปให้สั้นใน 3 บรรทัด"];
  return ["ข่าวนี้กระทบผู้ใช้ทั่วไปอย่างไร", "อธิบายคำศัพท์ในข่าวนี้", "สรุปให้สั้นใน 3 บรรทัด"];
}

export function roundMeta(n: NewsItem) {
  const todayIso = process.env.NEXT_PUBLIC_SUPABASE_URL ? new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10) : "2026-12-05";
  const today = n.round.date === todayIso;
  return `${n.category}, ${today ? `วันนี้ ${n.round.slot}` : shortDate(n.round.date)}`;
}
