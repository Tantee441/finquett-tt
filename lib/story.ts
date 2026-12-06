import type { NewsItem } from "./api/types";
import { monthShort } from "./format";
import type { Lang } from "./i18n";

export function shortDate(iso: string, lang: Lang = "th") {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${monthShort(m - 1, lang)}`;
}

const IMPACT_LABEL = { positive: "ด้านบวก", negative: "ด้านลบ", longterm: "ระยะยาว" } as const;
const IMPACT_LABEL_EN = { positive: "Upside", negative: "Downside", longterm: "Long term" } as const;

/** Rows for the three Pro sections; null for free users (content never sent). */
export function proRows(n: NewsItem, lang: Lang = "th") {
  const en = lang === "en";
  const p = n.pro;
  if (!p) return { facts: null, analysis: null, timeline: null };
  return {
    facts: p.facts,
    analysis: [
      { k: en ? "Overview" : "ภาพรวม", v: p.analysis.summary },
      ...p.analysis.impacts.map((i) => ({ k: (en ? IMPACT_LABEL_EN : IMPACT_LABEL)[i.tag], v: i.text })),
      { k: en ? "What to watch" : "ต้องติดตาม", v: p.analysis.watch },
    ],
    timeline: p.timeline.map((t) => ({ k: shortDate(t.date, lang), v: t.text })),
  };
}

export function suggestedAsks(n: NewsItem, lang: Lang = "th") {
  if (lang === "en") {
    if (n.category === "Central Banking") return ["How does this affect the baht?", "If the Fed holds rates, which Thai sectors benefit?", "Summarize this in 3 lines"];
    if (n.category === "Stock Market") return ["Which sectors are worth watching after this?", "Is this related to interest rates?", "Summarize this in 3 lines"];
    return ["How does this affect everyday people?", "Explain the terms in this story", "Summarize this in 3 lines"];
  }
  if (n.category === "Central Banking") return ["ข่าวนี้กระทบเงินบาทอย่างไร", "ถ้า Fed ไม่ลดดอกเบี้ย หุ้นไทยกลุ่มไหนได้ผล", "สรุปให้สั้นใน 3 บรรทัด"];
  if (n.category === "Stock Market") return ["หุ้นกลุ่มไหนน่าจับตาจากข่าวนี้", "ข่าวนี้เกี่ยวกับดอกเบี้ยไหม", "สรุปให้สั้นใน 3 บรรทัด"];
  return ["ข่าวนี้กระทบผู้ใช้ทั่วไปอย่างไร", "อธิบายคำศัพท์ในข่าวนี้", "สรุปให้สั้นใน 3 บรรทัด"];
}

export function roundMeta(n: NewsItem, lang: Lang = "th") {
  const todayIso = process.env.NEXT_PUBLIC_SUPABASE_URL ? new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10) : "2026-12-05";
  const today = n.round.date === todayIso;
  return `${n.category}, ${today ? `${lang === "en" ? "Today" : "วันนี้"} ${n.round.slot}` : shortDate(n.round.date, lang)}`;
}
