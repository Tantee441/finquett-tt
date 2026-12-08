import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "@/lib/supabase/server";

/** Ask AI model (news summaries use Gemini, see lib/server/gemini.ts). */
export const ASK_MODEL = process.env.FQ_ASK_MODEL || "claude-opus-5-5";

/** USD per 1M tokens [input, output], for the cost column in the backoffice. */
const PRICES: Record<string, [number, number]> = {
  "claude-opus-5-5": [4, 20],
  "claude-sonnet-5-5": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-fable-5-2": [8, 40],
};
/** Gemini (news pipeline): set FQ_GEMINI_PRICE_IN / FQ_GEMINI_PRICE_OUT (USD per 1M tokens) to your model's rates. */
const GEMINI_PRICE: [number, number] = [Number(process.env.FQ_GEMINI_PRICE_IN || 0.3), Number(process.env.FQ_GEMINI_PRICE_OUT || 2.5)];
/** Pro-tier Gemini (models with "pro" in the name): FQ_GEMINI_PRO_PRICE_IN / _OUT. Defaults are estimates; set the real rates. */
const GEMINI_PRO_PRICE: [number, number] = [Number(process.env.FQ_GEMINI_PRO_PRICE_IN || 1.25), Number(process.env.FQ_GEMINI_PRO_PRICE_OUT || 10)];
const USD_THB = Number(process.env.FQ_USD_THB || 35);

export function aiEnabled() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/**
 * Which model answers Ask AI: Gemini by default (same key as the news pipeline),
 * Claude when FQ_ASK_PROVIDER=claude (or when only ANTHROPIC_API_KEY is set). null = no key.
 */
export function askProvider(): "gemini" | "claude" | null {
  const claude = aiEnabled();
  const gemini = Boolean(process.env.GEMINI_API_KEY);
  if (process.env.FQ_ASK_PROVIDER === "claude" && claude) return "claude";
  if (gemini) return "gemini";
  return claude ? "claude" : null;
}

let client: Anthropic | null = null;
export function anthropic() {
  if (!aiEnabled()) throw new Error("ยังไม่ได้ตั้ง ANTHROPIC_API_KEY");
  return (client ??= new Anthropic());
}

/** Server-side refusal fallback: if the model declines, the API reruns the request on a fallback model. */
export const FALLBACK = { betas: ["server-side-fallback-2026-07-01"] as Anthropic.Beta.AnthropicBeta[], fallbacks: "default" as const };

type Usage = { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null };

/** Cost in THB. Cache reads bill at 10%, cache writes at 125% of input. */
export function costTHB(model: string, u: Usage) {
  const [inp, out] = PRICES[model] ?? (model.startsWith("gemini") ? (/-pro\b/.test(model) ? GEMINI_PRO_PRICE : GEMINI_PRICE) : PRICES["claude-opus-5-5"]);
  const input = u.input_tokens + (u.cache_read_input_tokens ?? 0) * 0.1 + (u.cache_creation_input_tokens ?? 0) * 1.25;
  return ((input * inp + u.output_tokens * out) / 1e6) * USD_THB;
}

export async function logUsage(feature: "summary" | "ask" | "wrap" | "analysis", model: string, u: Usage, extra: { userId?: string | null; newsId?: string | null } = {}) {
  await db()
    .from("ai_usage")
    .insert({
      feature,
      model,
      input_tokens: u.input_tokens + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0),
      output_tokens: u.output_tokens,
      cost: Number(costTHB(model, u).toFixed(4)),
      user_id: extra.userId ?? null,
      news_id: extra.newsId ?? null,
    });
}
