import { cookies } from "next/headers";
import type { Plan } from "./api/types";
import { isProActive, parseSub, SUB_COOKIE } from "./api/billing";

/**
 * Mock session (HANDOFF §2: auth flow is complete but mocked).
 * Cookies: fq_session=1 when signed in, fq_plan=free|pro, fq_nick=<nickname>.
 * Swap this for Supabase Auth later; pages only use getSession().
 */
export type Session = { userId: string; nickname: string; plan: Plan };

export const SESSION_COOKIE = "fq_session";
export const PLAN_COOKIE = "fq_plan";
export const NICK_COOKIE = "fq_nick";

const PREVIEW = process.env.PREVIEW_EXPORT === "1";

export async function getSession(): Promise<Session | null> {
  if (PREVIEW) return { userId: "u_demo", nickname: "ต้น", plan: "free" };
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
  return (await getSession()) ?? { userId: "u_demo", nickname: "ต้น", plan: "free" };
}
