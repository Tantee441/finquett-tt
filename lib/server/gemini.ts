import "server-only";
// Gemini runs the news pipeline (summaries, round briefs), Ask AI (unless FQ_ASK_PROVIDER=claude)
// and Pro story analysis (GEMINI_PRO_MODEL, see lib/server/analysis.ts).
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

/** Set GEMINI_MODEL to the model you want; check the current list at ai.google.dev. */
export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
/** Stronger model for Pro: on-demand story analysis and Pro members' Ask AI. Falls back to GEMINI_MODEL if unavailable. */
export const GEMINI_PRO_MODEL = process.env.GEMINI_PRO_MODEL || "gemini-3.5-pro";

export function geminiEnabled() {
  return Boolean(process.env.GEMINI_API_KEY);
}

let client: GoogleGenAI | null = null;
function gemini() {
  if (!geminiEnabled()) throw new Error("ยังไม่ได้ตั้ง GEMINI_API_KEY");
  return (client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));
}

export type GeminiUsage = { input_tokens: number; output_tokens: number };

/** A chat turn for multi-turn prompts (Ask AI). */
export type GeminiTurn = { role: "user" | "model"; text: string };

/** One JSON-shaped answer, validated against the zod schema. Throws with a Thai message on failure. */
export async function geminiJSON<T extends z.ZodType>(schema: T, system: string, user: string | GeminiTurn[], opts: { model?: string } = {}): Promise<{ data: z.infer<T>; model: string; usage: GeminiUsage }> {
  const model = opts.model || GEMINI_MODEL;
  const { $schema: _drop, ...jsonSchema } = z.toJSONSchema(schema) as Record<string, unknown>;
  void _drop;
  const res = await gemini().models.generateContent({
    model,
    contents: typeof user === "string" ? user : user.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    config: {
      systemInstruction: system,
      responseMimeType: "application/json",
      responseJsonSchema: jsonSchema,
      temperature: 0.3,
    },
  });
  const u = res.usageMetadata;
  const usage = { input_tokens: u?.promptTokenCount ?? 0, output_tokens: (u?.candidatesTokenCount ?? 0) + (u?.thoughtsTokenCount ?? 0) };
  const reason = res.candidates?.[0]?.finishReason;
  const text = res.text;
  if (!text) throw Object.assign(new Error(reason === "SAFETY" ? "Gemini ปฏิเสธการสรุปข่าวนี้" : reason === "MAX_TOKENS" ? "สรุปยาวเกินกำหนด" : "Gemini ไม่ได้ตอบกลับ"), { usage });
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw Object.assign(new Error("Gemini ตอบกลับไม่ตรงรูปแบบ"), { usage });
  }
  const ok = schema.safeParse(parsed);
  if (!ok.success) throw Object.assign(new Error("Gemini ตอบกลับไม่ครบตามรูปแบบ"), { usage });
  return { data: ok.data, model: res.modelVersion || model, usage };
}

/** True when Gemini rejected the model name itself (not found / not available to this key). */
export function modelUnavailable(e: unknown) {
  const m = String((e as { message?: string })?.message ?? e);
  return /\b404\b|NOT_FOUND|not found|is not supported|not available/i.test(m);
}
