import "server-only";
// Pro deep analysis: made on demand the first time a Pro member opens a story, with the stronger
// model (GEMINI_PRO_MODEL), then cached on news_items.pro / en.pro for every later reader.
import { z } from "zod";
import { db } from "@/lib/supabase/server";
import { logUsage } from "@/lib/server/ai";
import { geminiEnabled, geminiJSON, GEMINI_MODEL, GEMINI_PRO_MODEL, modelUnavailable, type GeminiTurn } from "@/lib/server/gemini";

/** Call the Pro model; if Gemini rejects the model name, record it and answer with the normal model instead. */
export async function geminiProJSON<T extends z.ZodType>(schema: T, system: string, user: string | GeminiTurn[]) {
  if (GEMINI_PRO_MODEL === GEMINI_MODEL) return geminiJSON(schema, system, user);
  try {
    return await geminiJSON(schema, system, user, { model: GEMINI_PRO_MODEL });
  } catch (e) {
    if (!modelUnavailable(e)) throw e;
    await db()
      .from("app_errors")
      .insert({ source: "gemini.pro_model", message: `GEMINI_PRO_MODEL "${GEMINI_PRO_MODEL}" unavailable, used ${GEMINI_MODEL}`, detail: { error: String((e as Error).message ?? e).slice(0, 2000) } })
      .then(() => {}, () => {});
    return geminiJSON(schema, system, user);
  }
}

const Pro = z.object({
  facts: z.array(z.object({ k: z.string(), v: z.string() })).describe("3-6 key figures exactly as stated in the article (label + value with unit); fewer if the article has fewer"),
  analysis: z.object({
    summary: z.string().describe("3-5 sentences: why this happened and the mechanism of how it affects money, prices, rates or businesses"),
    impacts: z
      .array(z.object({ tag: z.enum(["positive", "negative", "longterm"]), text: z.string() }))
      .describe("2-4 concrete impacts for Thai readers: which sectors, groups of people or kinds of companies, and through what channel"),
    watch: z.string().describe("the next signal, data release or decision to watch, one or two sentences"),
  }),
  timeline: z.array(z.object({ date: z.string().describe("YYYY-MM-DD"), text: z.string() })).describe("0-5 dated events that the article itself mentions; empty if none"),
});

const Analysis = z.object({
  th: Pro.describe("Thai version"),
  en: Pro.describe("the same content in plain English: same figures, dates and tags"),
});

const SYSTEM = `คุณคือนักวิเคราะห์เศรษฐกิจและการเงินอาวุโสของ FINQUETT เขียนบทวิเคราะห์เชิงลึกสำหรับสมาชิก Pro (คนไทยทั่วไปที่สนใจการเงิน)

ข้อเท็จจริง
- facts และ timeline ใช้เฉพาะตัวเลข วันที่ และเหตุการณ์ที่อยู่ในต้นฉบับเท่านั้น ห้ามเดา ห้ามปัดเลขใหม่ ห้ามเติมจากความรู้อื่น
- ถ้าต้นฉบับไม่มีตัวเลขหรือวันที่ ให้ใส่น้อยลงหรือเว้นว่าง ดีกว่าแต่งขึ้น

การวิเคราะห์
- อธิบายกลไกเหตุและผล: เรื่องนี้ส่งผลต่อดอกเบี้ย ค่าเงิน ราคา สินเชื่อ กำไรบริษัท หรือการใช้จ่ายอย่างไร ผ่านช่องทางไหน
- ระบุกลุ่มที่ได้หรือเสียประโยชน์ให้ชัด (ภาคธุรกิจ ประเภทบริษัท ผู้กู้ ผู้ออม ผู้ส่งออก ฯลฯ) และโยงกับประเทศไทยเมื่อเกี่ยวข้อง
- ใช้ความรู้ทั่วไปด้านเศรษฐศาสตร์ในการอธิบายกลไกได้ แต่ห้ามอ้างตัวเลขหรือเหตุการณ์ใหม่ที่ไม่มีในต้นฉบับ ถ้าไม่แน่ใจให้เขียนเป็นเงื่อนไข ("ถ้า... อาจ...")
- ห้ามแนะนำซื้อขายหุ้นหรือสินทรัพย์ใด ห้ามให้ราคาเป้าหมาย ห้ามฟันธงอนาคต
- ภาษาไทยธรรมดา ประโยคสั้น อธิบายศัพท์เทคนิคเมื่อใช้ ตัวเลขใช้เลขอารบิก

ช่อง en คือเนื้อหาเดียวกันเป็นภาษาอังกฤษเรียบง่าย ตัวเลข วันที่ และ tag ตรงกับฉบับไทยทุกจุด`;

type Row = { id: string; headline: string; original_title: string; original_body: string; summary: { text: string }[] | null; key_points: string[] | null; pro: unknown; en: Record<string, unknown> | null; published_at: string | null };

/** Make (or reuse) the Pro analysis for one published story. Returns "ready" | "exists". Throws with a Thai message on failure. */
export async function analyzeStory(id: string, userId: string | null): Promise<"ready" | "exists"> {
  const { data } = await db().from("news_items").select("id,headline,original_title,original_body,summary,key_points,pro,en,published_at").eq("id", id).eq("status", "published").maybeSingle();
  const n = data as Row | null;
  if (!n) throw new Error("ไม่พบข่าว");
  if (n.pro) return "exists";
  if (!geminiEnabled()) throw new Error("ยังไม่ได้ตั้งค่า AI");

  const user = [
    `วันที่เผยแพร่: ${(n.published_at ?? "").slice(0, 10)}`,
    `หัวข้อ: ${n.headline}`,
    `สรุป: ${(n.summary ?? []).map((p) => p.text).join(" ")}`,
    `ประเด็น: ${(n.key_points ?? []).join(" / ")}`,
    `\nต้นฉบับ (${n.original_title}):\n${n.original_body.slice(0, 20000)}`,
  ].join("\n");

  let res: Awaited<ReturnType<typeof geminiProJSON<typeof Analysis>>>;
  try {
    res = await geminiProJSON(Analysis, SYSTEM, user);
  } catch (e) {
    const usage = (e as { usage?: { input_tokens: number; output_tokens: number } }).usage;
    if (usage) await logUsage("analysis", GEMINI_PRO_MODEL, usage, { userId, newsId: id }).catch(() => {});
    await db()
      .from("app_errors")
      .insert({ source: "analysis.gemini", message: String((e as Error).message ?? e).slice(0, 4000), detail: { newsId: id } })
      .then(() => {}, () => {});
    throw new Error("วิเคราะห์ไม่สำเร็จ ลองใหม่อีกครั้ง");
  }
  await logUsage("analysis", res.model, res.usage, { userId, newsId: id });

  // Only fill when still empty, so two Pro members opening the story at once don't overwrite each other.
  const en = n.en ? { ...n.en, pro: res.data.en } : null;
  await db().from("news_items").update({ pro: res.data.th, ...(en ? { en } : {}) }).eq("id", id).is("pro", null);
  return "ready";
}
