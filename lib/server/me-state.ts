import "server-only";
import type { Plan } from "@/lib/api/types";
import { db, ok } from "@/lib/supabase/server";
import { getSettings } from "./settings";
import { currentProfile, planOf, saveTopics, type ProfileRow } from "./user";

/** Keys mirror lib/client-store.ts so existing client components keep working. */
export interface MeState {
  ai_threads: number;
  userId: string;
  plan: Plan;
  account: string;              // phone or email shown on signup
  nick: string;
  avatar: string;
  birth: string;
  lang: "th" | "en";
  dark: boolean;
  registered: string;           // "1" once signup is done
  topics: string[];
  pendingTopics: string[] | null;
  pendingFrom: string | null;
  liked: string[];
  saved: string[];
  notif_prefs: { am: boolean; pm: boolean; quiet: boolean; hot: boolean; wrapW: boolean; wrapM: boolean };
  notif_read: boolean;
  ai_cleared: boolean;
  tax_profile: { name: string; taxId: string; branch: string; address: string } | null;
}

function phoneDisplay(p: string | null) {
  if (!p) return "";
  const d = p.replace(/\D/g, "").replace(/^66/, "0");
  return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : p;
}

export async function getMeState(p?: ProfileRow | null): Promise<MeState | null> {
  const profile = p ?? (await currentProfile());
  if (!profile) return null;
  const id = profile.id;
  const [plan, likes, saves, prefs, unread, threads, tax] = await Promise.all([
    planOf(id),
    db().from("news_likes").select("news_id").eq("user_id", id).order("created_at", { ascending: false }),
    db().from("news_saves").select("news_id").eq("user_id", id).order("created_at", { ascending: false }),
    db().from("notification_prefs").select("*").eq("user_id", id).maybeSingle(),
    db().from("notifications").select("id", { count: "exact", head: true }).eq("user_id", id).is("read_at", null),
    db().from("ai_threads").select("id", { count: "exact", head: true }).eq("user_id", id),
    db().from("tax_profiles").select("*").eq("user_id", id).maybeSingle(),
  ]);
  const pr = prefs.data;
  return {
    userId: id,
    plan,
    account: phoneDisplay(profile.phone) || profile.email || "",
    nick: profile.nickname,
    avatar: profile.avatar_url ?? "",
    birth: profile.birth_date ?? "",
    lang: profile.language,
    dark: profile.dark_mode,
    registered: profile.registered ? "1" : "",
    topics: profile.topics,
    pendingTopics: profile.pending_topics,
    pendingFrom: profile.pending_from,
    liked: (likes.data ?? []).map((r) => r.news_id),
    saved: (saves.data ?? []).map((r) => r.news_id),
    notif_prefs: pr
      ? { am: pr.am, pm: pr.pm, quiet: pr.quiet, hot: pr.hot, wrapW: pr.wrap_w, wrapM: pr.wrap_m }
      : { am: true, pm: true, quiet: true, hot: false, wrapW: true, wrapM: true },
    notif_read: (unread.count ?? 0) === 0,
    ai_cleared: (threads.count ?? 0) === 0,
    ai_threads: threads.count ?? 0,
    tax_profile: tax.data ? { name: tax.data.name, taxId: tax.data.tax_id, branch: tax.data.branch, address: tax.data.address } : null,
  };
}

const str = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");
const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length < 120).slice(0, 2000) : []);

/** Replace a user's like/save set with `next`, inserting and deleting only the difference. */
async function syncSet(table: "news_likes" | "news_saves", userId: string, next: string[]) {
  const cur = (ok(await db().from(table).select("news_id").eq("user_id", userId), table) as { news_id: string }[]).map((r) => r.news_id);
  const add = next.filter((x) => !cur.includes(x));
  const del = cur.filter((x) => !next.includes(x));
  if (del.length) await db().from(table).delete().eq("user_id", userId).in("news_id", del);
  if (add.length) {
    const exist = (ok(await db().from("news_items").select("id").in("id", add), "news") as { id: string }[]).map((r) => r.id);
    if (exist.length) await db().from(table).insert(exist.map((news_id) => ({ user_id: userId, news_id })));
  }
}

async function uploadAvatar(userId: string, dataUrl: string) {
  const m = /^data:(image\/(png|jpeg));base64,(.+)$/.exec(dataUrl);
  if (!m) throw new Error("bad image");
  const bytes = Buffer.from(m[3], "base64");
  if (bytes.length > 5 * 1024 * 1024) throw new Error("too large");
  const path = `${userId}/${Date.now()}.${m[2] === "png" ? "png" : "jpg"}`;
  const up = await db().storage.from("avatars").upload(path, bytes, { contentType: m[1], upsert: true });
  if (up.error) throw new Error(up.error.message);
  return db().storage.from("avatars").getPublicUrl(path).data.publicUrl;
}

/** Apply one client-store write. Returns fields to merge back into the page state. */
export async function applyMeState(key: string, value: unknown): Promise<Partial<MeState>> {
  const p = await currentProfile();
  if (!p) throw new Error("unauthenticated");
  const id = p.id;
  const profile = (patch: Record<string, unknown>) => db().from("profiles").update(patch).eq("id", id);

  switch (key) {
    case "nick": {
      const nick = str(value, 20).trim();
      if (nick) await profile({ nickname: nick, name: p.name || nick });
      return { nick };
    }
    case "avatar": {
      if (!value) {
        await profile({ avatar_url: null });
        return { avatar: "" };
      }
      const url = await uploadAvatar(id, str(value, 8_000_000));
      await profile({ avatar_url: url });
      return { avatar: url };
    }
    case "birth": {
      const b = str(value, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(b)) await profile({ birth_date: b });
      return { birth: b };
    }
    case "lang":
      await profile({ language: value === "en" ? "en" : "th" });
      return { lang: value === "en" ? "en" : "th" };
    case "dark":
      await profile({ dark_mode: !!value });
      return { dark: !!value };
    case "registered":
      await profile({ registered: true });
      return { registered: "1" };
    case "topics": {
      const plan = await planOf(id);
      const limit = (await getSettings()).limits.free.topics;
      const r = await saveTopics(id, ids(value), plan, limit);
      return { topics: r.topics, pendingTopics: r.pending };
    }
    case "liked":
      await syncSet("news_likes", id, ids(value));
      return {};
    case "saved": {
      // Saving is a Pro feature (HANDOFF §6.1); free members may only remove.
      const plan = await planOf(id);
      const next = ids(value);
      if (plan !== "pro") {
        const cur = (ok(await db().from("news_saves").select("news_id").eq("user_id", id), "saves") as { news_id: string }[]).map((r) => r.news_id);
        await syncSet("news_saves", id, next.filter((x) => cur.includes(x)));
      } else await syncSet("news_saves", id, next);
      return {};
    }
    case "notif_prefs": {
      const v = (value ?? {}) as Record<string, unknown>;
      const plan = await planOf(id);
      const pro = plan === "pro";
      const row = { user_id: id, am: v.am !== false, pm: v.pm !== false, quiet: v.quiet !== false, hot: pro && !!v.hot, wrap_w: pro && v.wrapW !== false, wrap_m: pro && v.wrapM !== false, updated_at: new Date().toISOString() };
      await db().from("notification_prefs").upsert(row);
      return {};
    }
    case "notif_read":
      if (value) await db().from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", id).is("read_at", null);
      return { notif_read: !!value };
    case "ai_cleared":
      if (value) await db().from("ai_threads").delete().eq("user_id", id);
      return { ai_cleared: !!value };
    case "read":
      if (Array.isArray(value) && value.length === 0) await db().from("news_reads").delete().eq("user_id", id);
      return {};
    case "tax_profile": {
      if (!value) {
        await db().from("tax_profiles").delete().eq("user_id", id);
        return { tax_profile: null };
      }
      const v = value as Record<string, unknown>;
      const t = { name: str(v.name), taxId: str(v.taxId, 13).replace(/\D/g, ""), branch: str(v.branch, 40) || "head", address: str(v.address, 500) };
      if (!t.name || t.taxId.length !== 13 || !t.address) throw new Error("invalid tax profile");
      await db().from("tax_profiles").upsert({ user_id: id, name: t.name, tax_id: t.taxId, branch: t.branch, address: t.address, updated_at: new Date().toISOString() });
      return { tax_profile: t };
    }
    default:
      return {};
  }
}
