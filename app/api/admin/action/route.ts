/* eslint-disable @typescript-eslint/no-explicit-any -- loosely typed Supabase rows and action payloads */
import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";
import { notifyProGrant } from "@/lib/server/pro-grant";
import { audit, currentAdmin, levelFor, type PermKey } from "@/lib/admin/auth";
import type { AdminUser } from "@/lib/admin/types";

export const dynamic = "force-dynamic";

type Payload = Record<string, any>;
type Handler = { perm: PermKey; run: (p: Payload, me: AdminUser) => Promise<string | void> };

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Columns an admin may set on news_items, keyed by the AdminNewsItem field. */
const NEWS_FIELDS: Record<string, string> = {
  headline: "headline",
  keyPoints: "key_points",
  categoryId: "category_id",
  topics: "topics",
  status: "status",
  importance: "importance",
  scheduledFor: "scheduled_for",
  publishedAt: "published_at",
  channels: "channels",
  autoScheduled: "auto_scheduled",
  pinned: "pinned",
  flagged: "flagged",
  flagReason: "flag_reason",
  summaryError: "summary_error",
  summarizedAt: "summarized_at",
};
const NEWS_STATUS = ["fetched", "summarized", "scheduled", "published", "summary_failed", "needs_review", "hidden"];

async function newsRow(patch: Payload) {
  const { currentRound } = await import("@/lib/server/time");
  const row: Payload = { updated_at: new Date().toISOString() };
  for (const [k, col] of Object.entries(NEWS_FIELDS)) if (k in patch) row[col] = patch[k];
  if ("summary" in patch && typeof patch.summary === "string") {
    row.summary = patch.summary
      .split(/\n{2,}/)
      .map((t: string) => t.trim())
      .filter(Boolean)
      .map((text: string) => ({ text, refs: [] }));
  }
  if (row.status && !NEWS_STATUS.includes(row.status)) throw new Error("สถานะข่าวไม่ถูกต้อง");
  if (row.channels) row.channels = (row.channels as string[]).filter((c) => ["web", "app", "push"].includes(c));
  // A news item belongs to the round live at the moment it goes out.
  const at = row.published_at ?? row.scheduled_for;
  if (at && (row.status === "scheduled" || row.status === "published")) {
    const r = currentRound(Date.parse(at));
    row.round_date = r.date;
    row.round_slot = r.slot;
  }
  if (row.status === "hidden") row.pinned = false;
  return row;
}

const handlers: Record<string, Handler> = {
  // ------------------------------------------------------------ members
  "member.status": {
    perm: "members",
    async run({ id, status }, me) {
      if (status !== "active" && status !== "suspended") throw new Error("สถานะไม่ถูกต้อง");
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("profiles").update({ status }).eq("id", id));
      if (status === "suspended") await db().rpc("admin_revoke_sessions", { p_user: id });
      await audit(me, status === "suspended" ? "ระงับบัญชี" : "เปิดใช้บัญชี", id);
      return status === "suspended" ? "ระงับบัญชีแล้ว และออกจากระบบทุกอุปกรณ์" : "เปิดใช้บัญชีแล้ว";
    },
  },
  "member.grantPro": {
    perm: "members",
    async run({ id, days = 30 }, me) {
      const { db } = await import("@/lib/supabase/server");
      const { data: p } = await db().from("profiles").select("email").eq("id", id).maybeSingle();
      if (!p) throw new Error("ไม่พบสมาชิก");
      // Already Pro: add the days to the current subscription instead of stacking a second one.
      const { data: cur } = await db().from("subscriptions").select("id,current_period_end").eq("user_id", id).in("status", ["trialing", "active", "past_due"]).gt("current_period_end", new Date().toISOString()).order("current_period_end", { ascending: false }).limit(1).maybeSingle();
      if (cur) {
        const end = new Date(Date.parse(cur.current_period_end) + Number(days) * 86400_000).toISOString();
        await must(db().from("subscriptions").update({ current_period_end: end, status: "active" }).eq("id", cur.id));
        await audit(me, "ขยาย Pro", id, `+${days} วัน ถึง ${end.slice(0, 10)}`);
        await notifyProGrant(id, Number(days), end, true).catch(() => {});
        return `สมาชิกเป็น Pro อยู่แล้ว ขยายเพิ่ม ${days} วัน ถึง ${end.slice(0, 10)}`;
      }
      const end = new Date(Date.now() + Number(days) * 86400_000).toISOString();
      // store_ref is unique per store: one reference per grant.
      const ref = `admin:${me.id}:${id}:${Date.now()}`;
      await must(
        db().from("subscriptions").insert({ user_id: id, store: "manual", store_ref: ref, plan: "pro_monthly", status: "active", collection: "invoice", email: p.email, current_period_end: end, cancel_at_period_end: true }),
      );
      await audit(me, "ให้สิทธิ์ Pro", id, `${days} วัน ถึง ${end.slice(0, 10)}`);
      await notifyProGrant(id, Number(days), end, false).catch(() => {});
      return `ให้สิทธิ์ Pro ${days} วันแล้ว`;
    },
  },
  "member.extend": {
    perm: "members",
    async run({ id, days = 30 }, me) {
      const { db } = await import("@/lib/supabase/server");
      const { data: s } = await db().from("subscriptions").select("id,current_period_end").eq("user_id", id).in("status", ["trialing", "active", "past_due"]).order("current_period_end", { ascending: false }).limit(1).maybeSingle();
      if (!s) throw new Error("สมาชิกนี้ไม่มีแพ็กเกจที่ใช้งานอยู่");
      const base = Math.max(Date.parse(s.current_period_end), Date.now());
      const end = new Date(base + Number(days) * 86400_000).toISOString();
      await must(db().from("subscriptions").update({ current_period_end: end, status: "active" }).eq("id", s.id));
      await audit(me, "ขยาย Pro", id, `ถึง ${end.slice(0, 10)}`);
      await notifyProGrant(id, Number(days), end, true).catch(() => {});
      return `ขยายถึง ${end.slice(0, 10)} แล้ว`;
    },
  },
  "member.reset": {
    perm: "members",
    async run({ id }, me) {
      const { db } = await import("@/lib/supabase/server");
      await must(db().rpc("admin_revoke_sessions", { p_user: id }));
      await audit(me, "รีเซ็ตการเข้าใช้", id, "ออกจากระบบทุกอุปกรณ์");
      return "ออกจากระบบทุกอุปกรณ์แล้ว สมาชิกต้องเข้าสู่ระบบใหม่";
    },
  },
  "member.notes": {
    perm: "members",
    async run({ id, notes }, me) {
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("profiles").update({ notes: String(notes ?? "").slice(0, 4000) }).eq("id", id));
      await audit(me, "แก้โน้ตสมาชิก", id);
      return "บันทึกโน้ตแล้ว";
    },
  },

  // ------------------------------------------------------------ news
  "news.update": {
    perm: "news",
    async run({ ids, patch, label }, me) {
      if (!Array.isArray(ids) || ids.length === 0 || ids.length > 500) throw new Error("ไม่ได้เลือกข่าว");
      const { db } = await import("@/lib/supabase/server");
      const row = await newsRow(patch ?? {});
      await must(db().from("news_items").update(row).in("id", ids));
      await audit(me, String(label || "แก้ไขข่าว"), ids.length === 1 ? ids[0] : `${ids.length} ข่าว`, Object.keys(patch ?? {}).join(", "));
    },
  },
  "news.updateMany": {
    perm: "news",
    async run({ items, label }, me) {
      if (!Array.isArray(items) || items.length === 0 || items.length > 500) throw new Error("ไม่ได้เลือกข่าว");
      const { db } = await import("@/lib/supabase/server");
      for (const { id, patch } of items) await must(db().from("news_items").update(await newsRow(patch ?? {})).eq("id", id));
      await audit(me, String(label || "แก้ไขข่าว"), `${items.length} ข่าว`);
    },
  },
  "category.update": {
    perm: "news",
    async run({ id, slots, requireReview }, me) {
      const { db } = await import("@/lib/supabase/server");
      const row: Payload = {};
      if (Array.isArray(slots)) {
        if (!slots.every((s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s))) throw new Error("เวลาสล็อตไม่ถูกต้อง");
        row.slots = [...new Set(slots as string[])].sort();
      }
      if (typeof requireReview === "boolean") row.require_review = requireReview;
      await must(db().from("news_categories").update(row).eq("id", id));
      await audit(me, "ตั้งค่าหมวดข่าว", id, JSON.stringify(row));
    },
  },
  "source.update": {
    perm: "news",
    async run({ id, requireReview, status }, me) {
      const { db } = await import("@/lib/supabase/server");
      const row: Payload = {};
      if (typeof requireReview === "boolean") row.require_review = requireReview;
      if (status === "blocked") Object.assign(row, { status, require_review: false, last_error: "บล็อกโดยผู้ดูแล" });
      if (status === "ok") Object.assign(row, { status, last_error: null });
      await must(db().from("news_sources").update(row).eq("id", id));
      await audit(me, status === "blocked" ? "บล็อกแหล่งข่าว" : status === "ok" ? "เลิกบล็อกแหล่งข่าว" : "ตั้งค่าแหล่งข่าว", id);
    },
  },
  "source.add": {
    perm: "news",
    async run({ name, feedUrl, lang, categoryId }, me) {
      const url = String(feedUrl ?? "").trim();
      if (!String(name ?? "").trim()) throw new Error("ใส่ชื่อแหล่ง");
      if (!/^https?:\/\/\S+$/.test(url)) throw new Error("ลิงก์ฟีดไม่ถูกต้อง");
      const { parseFeed } = await import("@/lib/server/pipeline");
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000), headers: { "user-agent": "Mozilla/5.0 (compatible; FinquettNewsBot/1.0)" } }).catch(() => null);
      if (!res?.ok) throw new Error(`เปิดฟีดไม่ได้${res ? ` (HTTP ${res.status})` : ""}`);
      const items = parseFeed(await res.text());
      if (!items.length) throw new Error("ลิงก์นี้ไม่ใช่ฟีด RSS/Atom หรือไม่มีข่าว");
      const id = String(name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `src-${Date.now().toString(36)}`;
      const { db } = await import("@/lib/supabase/server");
      const { error } = await db().from("news_sources").insert({ id, name: String(name).trim(), url: new URL(url).origin, feed_url: url, lang: lang === "en" ? "en" : "th", default_category_id: categoryId || null, kind: "RSS" });
      if (error) throw new Error(error.code === "23505" ? "มีแหล่งชื่อนี้แล้ว" : error.message);
      await audit(me, "เพิ่มแหล่งข่าว", id, url);
      return `เพิ่มแหล่งแล้ว ฟีดนี้มี ${items.length} ข่าว รอบดึงถัดไปจะรับข่าวใหม่`;
    },
  },
  "source.refetch": {
    perm: "news",
    async run({ id }, me) {
      const { fetchSources } = await import("@/lib/server/pipeline");
      const res = await fetchSources({ sourceId: id });
      await audit(me, "สั่งดึงข่าวใหม่", id, `${res.added} ข่าวใหม่`);
      return res.errors.length ? `ดึงไม่สำเร็จ: ${res.errors[0]}` : `ดึงแล้ว ได้ข่าวใหม่ ${res.added} รายการ`;
    },
  },
  "news.summarize": {
    perm: "news",
    async run({ id }, me) {
      const { summarizeItem } = await import("@/lib/server/pipeline");
      const status = await summarizeItem(id);
      await audit(me, "ให้ AI สรุปใหม่", id, status);
      return status === "summary_failed" ? "AI สรุปไม่สำเร็จ ดูข้อผิดพลาดในหน้าข่าว" : status === "needs_review" ? "สรุปแล้ว และพักไว้เพราะบังคับตรวจ" : "สรุปแล้วและเข้าสล็อตถัดไป";
    },
  },
  "topic.update": {
    perm: "topics",
    async run({ id, enabled }, me) {
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("topics").update({ enabled: Boolean(enabled) }).eq("id", id));
      await audit(me, enabled ? "เปิดหัวข้อ" : "ปิดหัวข้อ", id);
    },
  },

  // ------------------------------------------------------------ backoffice
  "settings.save": {
    perm: "settings",
    async run({ settings }, me) {
      const n = (v: unknown, min: number, max: number) => {
        const x = Number(v);
        if (!Number.isFinite(x) || x < min || x > max) throw new Error("ค่าตัวเลขไม่ถูกต้อง");
        return x;
      };
      const s = settings ?? {};
      n(s.prices?.monthly, 1, 100000);
      n(s.prices?.yearly, 1, 1000000);
      n(s.prices?.trialDays, 0, 90);
      n(s.limits?.free?.topics, 1, 8);
      n(s.limits?.free?.historyDays, 1, 3650);
      n(s.limits?.free?.askPerDay, 0, 1000);
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("app_settings").upsert({ id: 1, data: s, updated_at: new Date().toISOString() }));
      await audit(me, "บันทึกตั้งค่าระบบ", "app_settings");
      return "บันทึกค่าแล้ว มีผลกับผู้ใช้ทันที";
    },
  },
  "admin.invite": {
    perm: "admins",
    async run({ name, email, role }, me) {
      const addr = String(email ?? "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr)) throw new Error("อีเมลไม่ถูกต้อง");
      if (!["super", "admin", "support", "viewer"].includes(role)) throw new Error("บทบาทไม่ถูกต้อง");
      const { db } = await import("@/lib/supabase/server");
      const { error } = await db().from("admin_users").insert({ email: addr, name: String(name ?? "").trim(), role, status: "invited" });
      if (error) throw new Error(error.code === "23505" ? "อีเมลนี้เป็นผู้ดูแลอยู่แล้ว" : error.message);
      await audit(me, "เชิญผู้ดูแล", addr, role);
      return "เพิ่มคำเชิญแล้ว ให้ผู้ถูกเชิญเข้า /admin/login ด้วยอีเมลนี้";
    },
  },
  "announce.save": {
    perm: "announce",
    async run({ title, body, audience, channels, send }, me) {
      if (!String(title ?? "").trim() || !String(body ?? "").trim()) throw new Error("ใส่หัวข้อและเนื้อหา");
      if (!["all", "free", "pro"].includes(audience)) throw new Error("กลุ่มผู้รับไม่ถูกต้อง");
      const { db } = await import("@/lib/supabase/server");
      const now = new Date().toISOString();
      const { data: ann, error } = await db()
        .from("announcements")
        .insert({ title: String(title).trim(), body: String(body).trim(), audience, channels, status: send ? "sent" : "draft", sent_at: send ? now : null })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      let count = 0;
      if (send) count = await deliverAnnouncement(String(title).trim(), String(body).trim(), audience);
      await audit(me, send ? "ส่งประกาศ" : "เก็บร่างประกาศ", ann.id, send ? `ถึง ${count} คน` : "");
      return send ? `ส่งถึง ${count} คนแล้ว` : "เก็บฉบับร่างแล้ว";
    },
  },
  "cost.add": {
    perm: "costs",
    async run({ label, amount, month, category = "other", note = "" }, me) {
      const value = Number(amount);
      if (!String(label ?? "").trim() || !Number.isFinite(value) || value <= 0) throw new Error("ใส่ชื่อรายการและจำนวนเงินที่มากกว่า 0");
      if (!/^\d{4}-\d{2}$/.test(String(month))) throw new Error("เดือนไม่ถูกต้อง");
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("other_costs").insert({ label: String(label).trim(), amount: value, month, category, note }));
      await audit(me, "เพิ่มต้นทุน", String(label).trim(), `${value} บาท ${month}`);
      return "เพิ่มรายการแล้ว";
    },
  },
  "feedback.reviewed": {
    perm: "feedback",
    async run({ id }, me) {
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("ai_feedback").update({ reviewed: true }).eq("id", id));
      await audit(me, "อ่านความเห็น AI", id);
      return "ทำเครื่องหมายว่าอ่านแล้ว";
    },
  },
  "ticket.status": {
    perm: "support",
    async run({ id, status }, me) {
      if (!["open", "pending", "resolved"].includes(status)) throw new Error("สถานะไม่ถูกต้อง");
      const { db } = await import("@/lib/supabase/server");
      await must(db().from("tickets").update({ status }).eq("id", id));
      await audit(me, "อัปเดตคำร้อง", id, status);
      return status === "resolved" ? "ปิดคำร้องแล้ว" : "อัปเดตสถานะแล้ว";
    },
  },
  "ticket.reply": {
    perm: "support",
    async run({ id, body }, me) {
      const text = String(body ?? "").trim();
      if (!text) throw new Error("พิมพ์ข้อความก่อนส่ง");
      const { db } = await import("@/lib/supabase/server");
      const { data: t } = await db().from("tickets").select("user_id,subject,replies").eq("id", id).maybeSingle();
      if (!t) throw new Error("ไม่พบคำร้อง");
      const replies = [...(t.replies ?? []), { at: new Date().toISOString(), by: me.name, body: text }];
      await must(db().from("tickets").update({ replies, status: "pending" }).eq("id", id));
      if (t.user_id) {
        await db().from("notifications").insert({ user_id: t.user_id, kind: "system", title: `ทีมงานตอบคำร้อง: ${t.subject}`, body: text.slice(0, 300), href: "/profile" });
      }
      await audit(me, "ตอบคำร้อง", id);
      return t.user_id ? "ส่งคำตอบแล้ว ผู้ใช้เห็นในการแจ้งเตือน" : "เก็บคำตอบแล้ว (คำร้องนี้ไม่ผูกบัญชี ให้ตอบทางอีเมล)";
    },
  },
};

async function must(q: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await q;
  if (error) throw new Error(error.message);
}

/** In-app notification for every member in the audience. Push goes out with the push provider later. */
async function deliverAnnouncement(title: string, body: string, audience: "all" | "free" | "pro") {
  const { db } = await import("@/lib/supabase/server");
  const { grantsPro } = await import("@/lib/server/user");
  const { data: profiles } = await db().from("profiles").select("id").eq("status", "active").eq("registered", true).limit(100000);
  let ids = (profiles ?? []).map((p) => p.id as string);
  if (audience !== "all") {
    const { data: subs } = await db().from("subscriptions").select("user_id,status,current_period_end").in("status", ["trialing", "active", "past_due"]);
    const pro = new Set((subs ?? []).filter((s) => grantsPro(s as never)).map((s) => s.user_id as string));
    ids = ids.filter((id) => (audience === "pro" ? pro.has(id) : !pro.has(id)));
  }
  for (let i = 0; i < ids.length; i += 1000) {
    await must(db().from("notifications").insert(ids.slice(i, i + 1000).map((user_id) => ({ user_id, kind: "system", title, body, href: "/notifications" }))));
  }
  return ids.length;
}

export async function POST(req: Request) {
  if (!supabaseEnabled()) return NextResponse.json({ ok: true, mock: true });
  const me = await currentAdmin();
  if (!me) return fail("ต้องเข้าสู่ระบบผู้ดูแล", 401);
  const { action, payload } = (await req.json().catch(() => ({}))) as { action?: string; payload?: Payload };
  const h = action ? handlers[action] : undefined;
  if (!h) return fail("ไม่รู้จักคำสั่งนี้");
  if (levelFor(me, h.perm) !== "edit") return fail("บทบาทของคุณดูได้อย่างเดียว", 403);
  try {
    const message = await h.run(payload ?? {}, me);
    return NextResponse.json({ ok: true, message: message ?? null });
  } catch (e) {
    return fail(e instanceof Error ? e.message : "บันทึกไม่สำเร็จ", 400);
  }
}
