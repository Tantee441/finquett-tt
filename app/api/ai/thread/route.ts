import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** GET /api/ai/thread?id= : the signed-in member's own saved conversation, oldest turn first. */
export async function GET(req: Request) {
  if (!supabaseEnabled()) return NextResponse.json({ ok: false }, { status: 404 });
  const { authUser } = await import("@/lib/server/user");
  const user = await authUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ ok: false }, { status: 400 });
  const { db } = await import("@/lib/supabase/server");
  const { data: thread } = await db().from("ai_threads").select("id,news_id").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!thread) return NextResponse.json({ ok: false }, { status: 404 });
  const { data } = await db().from("ai_messages").select("role,content").eq("thread_id", id).order("created_at").order("role", { ascending: false }).limit(100);
  const msgs = (data ?? []).map((m) => (m.role === "user" ? { role: "user", text: (m.content as { text: string }).text } : { role: "ai", a: m.content }));
  return NextResponse.json({ ok: true, id, newsId: thread.news_id, msgs });
}
