import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";

/**
 * PDPA: delete the member and everything tied to them (profile rows cascade from auth.users).
 * A running paid subscription must be cancelled first so nobody is billed for a deleted account.
 */
export async function POST() {
  if (!supabaseEnabled()) return NextResponse.json({ ok: true });
  const { currentProfile, latestSubscription, grantsPro } = await import("@/lib/server/user");
  const { authClient, db } = await import("@/lib/supabase/server");
  const p = await currentProfile();
  if (!p) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  const sub = await latestSubscription(p.id);
  if (sub && grantsPro(sub) && !sub.cancel_at_period_end) {
    const where = sub.store === "stripe" ? "ที่หน้าจัดการแพ็กเกจ" : sub.store === "app_store" ? "ใน App Store" : "ใน Google Play";
    return NextResponse.json({ error: `ยกเลิกแพ็กเกจ Pro ${where} ก่อนลบบัญชี` }, { status: 409 });
  }
  await (await authClient()).auth.signOut();
  const { error } = await db().auth.admin.deleteUser(p.id);
  if (error) return NextResponse.json({ error: "ลบบัญชีไม่สำเร็จ ลองอีกครั้ง" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
