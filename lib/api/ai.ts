// Mock AI answers. Swap for a server route that calls the LLM with the story's sources (HANDOFF §2).
import type { NewsItem, Source } from "./types";

export type AiAnswer = { text: { t: string; refs: number[] }[]; note?: string; sources: Source[] };

const HOME_LOAN = /บ้าน|กู้|mlr|ผ่อน/i;
const SHORT = /สั้น|สรุป|ง่าย/;
const TERM = /ศัพท์|คืออะไร|หมายถึง/;
const BEFORE = /ก่อนหน้า|ย้อนหลัง/;
const UNCLEAR = /ไม่ชัด/;

export function mockAnswer(question: string, story: NewsItem | null): AiAnswer {
  const sources = story?.sources ?? [];
  const s = story?.summary ?? [];
  const first = s[0] ?? { text: "ข่าวรอบล่าสุดยังเน้นเรื่องดอกเบี้ยและค่าเงิน", refs: [1] };
  if (HOME_LOAN.test(question))
    return {
      text: [{ t: "ข่าวนี้ไม่ได้พูดถึงไทยโดยตรง", refs: [1] }, { t: "แต่วันเดียวกันธนาคารไทย 3 แห่งประกาศลด MLR", refs: [2] }],
      note: "ดอกเบี้ยบ้านในไทยขึ้นกับนโยบายของธนาคารกลางไทยและแต่ละธนาคาร ทิศทาง Fed เป็นเพียงปัจจัยหนึ่ง",
      sources,
    };
  if (SHORT.test(question)) return { text: (story?.keyPoints ?? [first.text]).slice(0, 3).map((t, i) => ({ t: `${i + 1}. ${t}`, refs: [] })), sources };
  if (TERM.test(question))
    return {
      text: [{ t: "MLR คืออัตราดอกเบี้ยเงินกู้ที่ธนาคารคิดกับลูกค้ารายใหญ่ชั้นดี ส่วน MRR ใช้กับลูกค้ารายย่อยชั้นดี สินเชื่อบ้านอัตราลอยตัวส่วนใหญ่อิง MRR", refs: [] }],
      note: "คำอธิบายศัพท์เป็นความรู้ทั่วไป ไม่ได้มาจากข่าวนี้โดยตรง",
      sources: [],
    };
  if (BEFORE.test(question) && story?.pro)
    return { text: story.pro.timeline.slice(0, 3).map((t) => ({ t: `${t.date.slice(8)}/${t.date.slice(5, 7)}: ${t.text}`, refs: [] })), sources };
  if (UNCLEAR.test(question)) return { text: [{ t: s[2]?.text ?? "ข่าวยังไม่ระบุตัวเลขหรือกรอบเวลาที่ชัดเจน", refs: s[2]?.refs ?? [] }], note: "ยังต้องรอข้อมูลรอบถัดไปก่อนสรุป", sources };
  return { text: [first, ...(s[1] ? [s[1]] : [])].map((p) => ({ t: p.text, refs: p.refs })), sources };
}
