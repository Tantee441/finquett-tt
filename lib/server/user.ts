import "server-only";
import { cache } from "react";
import type { Plan } from "@/lib/api/types";
import { authClient, db, ok } from "@/lib/supabase/server";
import { GRACE_DAYS } from "@/lib/api/billing";
import { nextRoundStart } from "./time";
import { CATEGORY_IDS } from "@/lib/categories";

export interface ProfileRow {
  id: string;
  email: string | null;
  phone: string | null;
  name: string;
  nickname: string;
  avatar_url: string | null;
  birth_date: string | null;
  language: "th" | "en";
  dark_mode: boolean;
  topics: string[];
  pending_topics: string[] | null;
  pending_from: string | null;
  registered: boolean;
  status: "active" | "suspended";
  platform: "web" | "ios" | "android";
  trial_used: boolean;
  stripe_customer_id: string | null;
  created_at: string;
}

export interface SubscriptionRow {
  id: string;
  user_id: string;
  store: "stripe" | "app_store" | "play_store";
  store_ref: string;
  plan: "pro_monthly" | "pro_yearly";
  status: "trialing" | "active" | "past_due" | "canceled" | "expired" | "pending";
  collection: "auto" | "invoice";
  method: { kind: "card"; brand: string; last4: string; exp: string } | { kind: "promptpay" } | null;
  email: string | null;
  trial_ends_at: string | null;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  next_plan: "pro_monthly" | "pro_yearly" | null;
  started_at: string;
  ended_at: string | null;
}

/** The signed-in auth user (verified with Supabase Auth), once per request. */
export const authUser = cache(async () => {
  const supa = await authClient();
  const { data } = await supa.auth.getUser();
  return data.user ?? null;
});

/** Profile of the signed-in member, with due pending topics applied. Null when signed out. */
export const currentProfile = cache(async (): Promise<ProfileRow | null> => {
  const user = await authUser();
  if (!user) return null;
  let row = ok(await db().from("profiles").select("*").eq("id", user.id).maybeSingle(), "profile") as ProfileRow | null;
  if (!row) {
    // The auth trigger normally creates it; recover if the row was removed.
    row = ok(
      await db()
        .from("profiles")
        .insert({ id: user.id, email: user.email, phone: user.phone, name: user.user_metadata?.full_name ?? "" })
        .select("*")
        .single(),
      "create profile",
    ) as ProfileRow;
  }
  return applyDuePending(row);
});

async function applyDuePending(p: ProfileRow): Promise<ProfileRow> {
  // Profiles saved before the switch to categories hold sub-topic names: convert them once.
  if (p.topics.some((t) => !CATEGORY_IDS.includes(t)) || p.pending_topics?.some((t) => !CATEGORY_IDS.includes(t))) {
    const fix = { topics: await toCategoryIds(p.topics), pending_topics: p.pending_topics ? await toCategoryIds(p.pending_topics) : null };
    await db().from("profiles").update(fix).eq("id", p.id);
    p = { ...p, ...fix };
  }
  if (!p.pending_topics || !p.pending_from || Date.parse(p.pending_from) > Date.now()) return p;
  const next = { topics: p.pending_topics, pending_topics: null, pending_from: null };
  await db().from("profiles").update(next).eq("id", p.id);
  return { ...p, ...next };
}

/** A subscription grants Pro while trialing/active, or past_due inside the grace window. */
export function grantsPro(s: Pick<SubscriptionRow, "status" | "current_period_end">, now = Date.now()) {
  const end = Date.parse(s.current_period_end);
  if (s.status === "trialing" || s.status === "active") return end > now;
  if (s.status === "past_due") return end + GRACE_DAYS * 86400_000 > now;
  return false;
}

/** Newest subscription for a member (any status). */
export const latestSubscription = cache(async (userId: string): Promise<SubscriptionRow | null> => {
  const rows = ok(
    await db().from("subscriptions").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(1),
    "subscription",
  ) as SubscriptionRow[];
  return rows[0] ?? null;
});

export const planOf = cache(async (userId: string): Promise<Plan> => {
  const rows = ok(
    await db().from("subscriptions").select("status,current_period_end").eq("user_id", userId).in("status", ["trialing", "active", "past_due"]),
    "plan",
  ) as Pick<SubscriptionRow, "status" | "current_period_end">[];
  return rows.some((r) => grantsPro(r)) ? "pro" : "free";
});

/**
 * Members follow big categories (news_categories ids). Older profiles stored sub-topic names:
 * map those to the categories that contain them, keeping order and dropping duplicates.
 */
export async function toCategoryIds(values: string[]): Promise<string[]> {
  const clean = [...new Set(values.filter((v) => typeof v === "string" && v.length < 80))];
  const legacy = clean.filter((v) => !CATEGORY_IDS.includes(v));
  const map = new Map<string, string>();
  if (legacy.length) {
    const rows = ok(await db().from("topics").select("name,category_id").in("name", legacy), "topics") as { name: string; category_id: string }[];
    for (const r of rows) map.set(r.name, r.category_id);
  }
  const enabled = ok(await db().from("news_categories").select("id").eq("enabled", true), "categories") as { id: string }[];
  const on = new Set(enabled.map((c) => c.id));
  return [...new Set(clean.map((v) => map.get(v) ?? v))].filter((v) => on.has(v));
}

/** Free plan: a category change starts at the next 06:00 round. Pro: at once. Returns what was stored. */
export async function saveTopics(userId: string, topics: string[], plan: Plan, limit: number) {
  const names = await toCategoryIds(topics);
  if (plan === "free") {
    const capped = names.slice(0, limit);
    const p = await currentProfile();
    // First choice (signup) applies at once; later changes wait for the next morning round.
    if (!p || p.topics.length === 0 || !p.registered) {
      await db().from("profiles").update({ topics: capped, pending_topics: null, pending_from: null }).eq("id", userId);
      return { topics: capped, pending: null as string[] | null };
    }
    await db().from("profiles").update({ pending_topics: capped, pending_from: nextRoundStart("06:00").toISOString() }).eq("id", userId);
    return { topics: p.topics, pending: capped };
  }
  await db().from("profiles").update({ topics: names, pending_topics: null, pending_from: null }).eq("id", userId);
  return { topics: names, pending: null };
}

/** Touch last_active_at at most every 10 minutes. */
export async function touchActive(p: ProfileRow & { last_active_at?: string }) {
  if (p.last_active_at && Date.now() - Date.parse(p.last_active_at) < 600_000) return;
  await db().from("profiles").update({ last_active_at: new Date().toISOString() }).eq("id", p.id);
}
