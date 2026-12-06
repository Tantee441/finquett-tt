import { NextResponse, type NextRequest } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";

/** "สรุปนี้ช่วยคุณไหม" and answer thumbs: { newsId?, vote: up|down, target: summary|ask|wrap, comment?, question? } */
export async function POST(req: NextRequest) {
  if (!supabaseEnabled()) return NextResponse.json({ ok: true });
  const { currentProfile } = await import("@/lib/server/user");
  const { db } = await import("@/lib/supabase/server");
  const p = await currentProfile();
  if (!p) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const vote = b.vote === "down" ? "down" : "up";
  const target = b.target === "ask" || b.target === "wrap" ? b.target : "summary";
  const newsId = typeof b.newsId === "string" ? b.newsId : null;
  let title = "";
  let model = "";
  if (newsId) {
    const { data } = await db().from("news_items").select("headline,model").eq("id", newsId).maybeSingle();
    if (!data) return NextResponse.json({ error: "not found" }, { status: 404 });
    title = data.headline;
    model = data.model ?? "";
    if (target === "summary") await db().from("story_feedback").upsert({ user_id: p.id, news_id: newsId, helpful: vote === "up" });
  }
  await db().from("ai_feedback").insert({
    user_id: p.id,
    vote,
    target,
    news_id: newsId,
    related_title: title,
    model: typeof b.model === "string" ? b.model.slice(0, 80) : model,
    comment: typeof b.comment === "string" ? b.comment.slice(0, 1000) : "",
    question: typeof b.question === "string" ? b.question.slice(0, 1000) : null,
  });
  return NextResponse.json({ ok: true });
}
