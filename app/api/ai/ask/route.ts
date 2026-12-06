import { NextResponse } from "next/server";
import { z } from "zod";
import { supabaseEnabled } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const Answer = z.object({
  text: z.array(z.object({ t: z.string(), refs: z.array(z.number().int()) })).describe("1-4 short Thai sentences or bullets; refs = numbers of the sources used, [] if none"),
  note: z.string().describe("Thai note when the answer is interpretation or general knowledge rather than from the sources; empty string otherwise"),
});

const SYSTEM = `คุณคือผู้ช่วยตอบคำถามข่าวการเงินของ FINQUETT ตอบเป็นภาษาไทยธรรมดา สั้น เข้าใจง่าย
- ตอบจากแหล่งข่าวที่ให้เป็นหลัก ใส่หมายเลขแหล่งที่ใช้ใน refs
- ถ้าต้องใช้ความรู้ทั่วไปหรือการตีความ ให้บอกใน note ว่าไม่ได้มาจากข่าวโดยตรง
- ถ้าแหล่งข่าวไม่มีคำตอบ บอกตรงๆ ว่าข่าวไม่ได้ระบุ อย่าเดา
- ห้ามแนะนำให้ซื้อหรือขายสินทรัพย์ใดๆ ห้ามรับประกันผลตอบแทน
- ไม่ตอบเรื่องที่ไม่เกี่ยวกับการเงินหรือเศรษฐกิจ ให้ชวนกลับมาที่ข่าวอย่างสุภาพ`;

type Hist = { role: "user" | "ai"; text: string };

export async function POST(req: Request) {
  if (!supabaseEnabled()) return NextResponse.json({ ok: false, mock: true });
  const { authUser, currentProfile, planOf } = await import("@/lib/server/user");
  const user = await authUser();
  if (!user) return NextResponse.json({ ok: false, error: "เข้าสู่ระบบก่อนถาม AI" }, { status: 401 });
  const { q, newsId, history } = (await req.json().catch(() => ({}))) as { q?: string; newsId?: string | null; history?: Hist[] };
  const question = String(q ?? "").trim().slice(0, 1000);
  if (!question) return NextResponse.json({ ok: false, error: "พิมพ์คำถามก่อน" }, { status: 400 });

  const { aiEnabled, anthropic, ASK_MODEL, FALLBACK, logUsage } = await import("@/lib/server/ai");
  if (!aiEnabled()) return NextResponse.json({ ok: false, error: "ระบบ AI ยังไม่เปิดใช้งาน" }, { status: 503 });
  const { db } = await import("@/lib/supabase/server");
  const { getSettings } = await import("@/lib/server/settings");
  const { bkkDate, bkkInstant } = await import("@/lib/server/time");
  const [profile, settings] = await Promise.all([currentProfile(), getSettings()]);
  if (!profile) return NextResponse.json({ ok: false, error: "ไม่พบบัญชี" }, { status: 401 });
  const plan = await planOf(user.id);

  // Daily limit (Bangkok day). Pro is unlimited unless a limit is set in settings.
  const limit = plan === "pro" ? settings.limits.pro.askPerDay : settings.limits.free.askPerDay;
  let used = 0;
  if (limit != null) {
    const { count } = await db().from("ai_usage").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("feature", "ask").gte("created_at", bkkInstant(bkkDate(), "00:00").toISOString());
    used = count ?? 0;
    if (used >= limit) return NextResponse.json({ ok: false, error: `วันนี้ถามครบ ${limit} ครั้งแล้ว${plan === "free" ? " อัปเกรดเป็น Pro เพื่อถามได้ไม่จำกัด" : ""}`, remaining: 0 }, { status: 429 });
  }

  // Context: the story being read, or the latest published stories in the member's topics.
  type Row = { id: string; headline: string; teaser: string; summary: { text: string }[]; key_points: string[]; sources: { name: string; title: string; url: string; logoUrl: string | null; meta: string }[]; pro: unknown; topic: string | null; published_at: string };
  const cols = "id,headline,teaser,summary,key_points,sources,pro,topic,published_at";
  let rows: Row[] = [];
  if (newsId) {
    const { data } = await db().from("news_items").select(cols).eq("id", newsId).eq("status", "published").maybeSingle();
    if (data) rows = [data as Row];
  }
  if (!rows.length) {
    let qy = db().from("news_items").select(cols).eq("status", "published").order("published_at", { ascending: false }).limit(12);
    if (profile.topics?.length) qy = qy.in("topic", profile.topics);
    rows = ((await qy).data ?? []) as Row[];
  }
  const origin = new URL(req.url).origin;
  const sources = rows.map((r, i) =>
    newsId && rows.length === 1
      ? { ref: i + 1, name: r.sources?.[0]?.name ?? "FINQUETT", title: r.sources?.[0]?.title ?? r.headline, meta: r.sources?.[0]?.meta ?? "", url: r.sources?.[0]?.url ?? `${origin}/story/${r.id}`, logoUrl: null }
      : { ref: i + 1, name: r.topic ?? "FINQUETT", title: r.headline, meta: r.published_at.slice(0, 10), url: `/story/${r.id}`, logoUrl: null },
  );
  const context = rows
    .map((r, i) => {
      const pro = plan === "pro" && r.pro ? `\nข้อมูลเชิงลึก: ${JSON.stringify(r.pro)}` : "";
      return `[${i + 1}] ${r.headline} (${r.published_at.slice(0, 10)})\n${(r.summary ?? []).map((p) => p.text).join("\n")}\nประเด็น: ${(r.key_points ?? []).join(" / ")}${pro}`;
    })
    .join("\n\n");

  const past = (history ?? []).slice(-6).map((h) => ({ role: h.role === "ai" ? ("assistant" as const) : ("user" as const), content: String(h.text).slice(0, 2000) }));
  const { betaZodOutputFormat } = await import("@anthropic-ai/sdk/helpers/beta/zod");
  try {
    const res = await anthropic().beta.messages.parse({
      model: ASK_MODEL,
      max_tokens: 8000,
      output_config: { effort: "low", format: betaZodOutputFormat(Answer) },
      ...FALLBACK,
      system: [
        { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
        { type: "text", text: `แหล่งข่าว:\n${context || "(ยังไม่มีข่าว)"}` },
      ],
      messages: [...past, { role: "user", content: question }],
    });
    await logUsage("ask", res.model, res.usage, { userId: user.id, newsId: newsId ?? null });
    if (res.stop_reason === "refusal" || !res.parsed_output) {
      return NextResponse.json({ ok: false, error: "AI ตอบคำถามนี้ไม่ได้ ลองถามใหม่อีกแบบ" }, { status: 422 });
    }
    const a = res.parsed_output;
    const answer = { text: a.text.map((p) => ({ t: p.t, refs: p.refs.filter((r) => r >= 1 && r <= sources.length) })), note: a.note || undefined, sources };
    return NextResponse.json({ ok: true, answer, remaining: limit == null ? null : Math.max(0, limit - used - 1), limit });
  } catch (e) {
    console.error("ask failed", e);
    return NextResponse.json({ ok: false, error: "AI ไม่ว่างชั่วคราว ลองใหม่อีกครั้ง" }, { status: 502 });
  }
}
