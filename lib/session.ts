import { cookies } from "next/headers";
import type { Plan } from "./api/types";
import { isProActive, parseSub, SUB_COOKIE } from "./api/billing";
import { supabaseEnabled } from "./supabase/env";

/**
 * Session for pages. With Supabase configured it comes from Supabase Auth + the profiles /
 * subscriptions tables. Without it (static preview, local demo) it falls back to the mock
 * cookies: fq_session=1 when signed in, fq_plan=free|pro, fq_nick=<nickname>.
 */
export type Session = {
  userId: string;
  nickname: string;
  plan: Plan;
  avatarUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  /** Followed topics (Supabase mode). Undefined in mock mode = no filtering. */
  topics?: string[];
};

export const SESSION_COOKIE = "fq_session";
export const PLAN_COOKIE = "fq_plan";
export const NICK_COOKIE = "fq_nick";

const PREVIEW = process.env.PREVIEW_EXPORT === "1";

export async function getSession(): Promise<Session | null> {
  if (PREVIEW) return { userId: "u_demo", nickname: "ต้น", plan: "free" };
  if (supabaseEnabled()) {
    const { currentProfile, planOf } = await import("./server/user");
    const p = await currentProfile();
    if (!p) return null;
    return { userId: p.id, nickname: p.nickname || p.name || "คุณ", plan: await planOf(p.id), avatarUrl: p.avatar_url, email: p.email, phone: p.phone, topics: p.topics };
  }
  const jar = await cookies();
  if (jar.get(SESSION_COOKIE)?.value !== "1") return null;
  // A subscription decides the plan (Pro ends by itself after a cancelled period); fq_plan is the fallback for demos.
  const sub = parseSub(jar.get(SUB_COOKIE)?.value);
  const plan: Plan = sub ? (isProActive(sub) ? "pro" : "free") : jar.get(PLAN_COOKIE)?.value === "pro" ? "pro" : "free";
  const nick = jar.get(NICK_COOKIE)?.value;
  return { userId: "u_demo", nickname: nick ? decodeURIComponent(nick) : "ต้น", plan };
}

/** For pages inside the app shell (middleware already redirected signed-out users). */
export async function requireSession(): Promise<Session> {
  const s = await getSession();
  if (s) return s;
  if (supabaseEnabled()) {
    const { redirect } = await import("next/navigation");
    redirect("/login");
  }
  return { userId: "u_demo", nickname: "ต้น", plan: "free" };
}
