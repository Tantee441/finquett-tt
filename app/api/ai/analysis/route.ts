import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** Pro members: make the deep analysis for one story (cached after the first call). Body: { id }. */
export async function POST(req: Request) {
  if (!supabaseEnabled()) return NextResponse.json({ ok: false, error: "ยังไม่ได้ตั้งค่าฐานข้อมูล" }, { status: 503 });
  const { authUser, planOf } = await import("@/lib/server/user");
  const user = await authUser();
  if (!user) return NextResponse.json({ ok: false, error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  if ((await planOf(user.id)) !== "pro") return NextResponse.json({ ok: false, error: "สำหรับสมาชิก Pro" }, { status: 403 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: unknown };
  // news_items ids are 32 hex characters (uuid without dashes); accept the dashed form too.
  if (typeof id !== "string" || !/^(?:[0-9a-f]{32}|[0-9a-f-]{36})$/i.test(id)) return NextResponse.json({ ok: false, error: "ไม่พบข่าว" }, { status: 400 });
  const { analyzeStory } = await import("@/lib/server/analysis");
  try {
    return NextResponse.json({ ok: true, status: await analyzeStory(id, user.id) });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message || "วิเคราะห์ไม่สำเร็จ" }, { status: 502 });
  }
}
