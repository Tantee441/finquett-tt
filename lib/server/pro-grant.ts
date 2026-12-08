import "server-only";
import { db } from "@/lib/supabase/server";
import { TH_MONTHS } from "@/lib/format";

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "7 มกราคม 2570" / "7 January 2027" in Bangkok time. */
function untilText(iso: string, lang: "th" | "en") {
  const d = new Date(Date.parse(iso) + 7 * 3600_000);
  return lang === "en" ? `${d.getUTCDate()} ${EN_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : `${d.getUTCDate()} ${TH_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear() + 543}`;
}

/**
 * Tell a member an admin gave (or extended) their Pro. The app shows the newest unread one
 * as a welcome popup (components/app/ProGrantPopup.tsx); it also lists in notifications.
 */
export async function notifyProGrant(userId: string, days: number, end: string, extended: boolean) {
  const { data: p } = await db().from("profiles").select("language").eq("id", userId).maybeSingle();
  const lang = p?.language === "en" ? "en" : "th";
  const title =
    lang === "en"
      ? extended
        ? `Your Pro access was extended by ${days} days`
        : `You've been given ${days} days of Pro`
      : extended
        ? `คุณได้รับสิทธิ์ Pro เพิ่มอีก ${days} วัน`
        : `คุณได้รับสิทธิ์ใช้งาน Pro ${days} วัน`;
  const body = lang === "en" ? `Pro is yours until ${untilText(end, "en")}.` : `ใช้งาน Pro ได้ถึง ${untilText(end, "th")}`;
  await db().from("notifications").insert({ user_id: userId, kind: "pro", title, body, href: "/pro" });
}
