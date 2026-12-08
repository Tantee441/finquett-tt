import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

/** The newest unread "you were given Pro" notice (last 30 days), for the welcome popup. */
export async function GET() {
  if (!supabaseEnabled()) return NextResponse.json({ grant: null });
  const { authUser } = await import("@/lib/server/user");
  const user = await authUser();
  if (!user) return NextResponse.json({ grant: null });
  const { db } = await import("@/lib/supabase/server");
  const { data } = await db()
    .from("notifications")
    .select("id,title,body")
    .eq("user_id", user.id)
    .eq("kind", "pro")
    .is("read_at", null)
    .gte("created_at", new Date(Date.now() - 30 * 86400_000).toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return NextResponse.json({ grant: data ?? null });
}

/** Popup dismissed: mark every unread Pro notice read so it shows once. */
export async function POST() {
  if (!supabaseEnabled()) return NextResponse.json({ ok: true });
  const { authUser } = await import("@/lib/server/user");
  const user = await authUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const { db } = await import("@/lib/supabase/server");
  await db().from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", user.id).eq("kind", "pro").is("read_at", null);
  return NextResponse.json({ ok: true });
}
