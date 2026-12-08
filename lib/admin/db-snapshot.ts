/* eslint-disable @typescript-eslint/no-explicit-any -- loosely typed Supabase rows and action payloads */
import "server-only";
// Builds the same AdminSnapshot the mock returns, from Supabase tables. lib/admin/queries.ts
// filters, sorts and pages it in memory, which is fine into the low tens of thousands of rows.
// When the tables outgrow that, move the heavy lists (members, payments, news) to SQL `.range()`.
import { cache } from "react";
import { db } from "@/lib/supabase/server";
import { getSettings } from "@/lib/server/settings";
import { grantsPro, type ProfileRow, type SubscriptionRow } from "@/lib/server/user";
import { bkkDateKey, bkkMonthKey, satang } from "./format";
import type {
  AdminNewsItem,
  AdminSnapshot,
  AdminTopic,
  AdminUser,
  AiCostRow,
  AiFeedback,
  AlertItem,
  Announcement,
  AuditEvent,
  DailyPoint,
  Kpis,
  Member,
  MemberAiUsage,
  NewsCategory,
  NewsSource,
  OtherCost,
  Payment,
  Publication,
  Subscription,
  Ticket,
} from "./types";

const DAY = 86400_000;

/** Read every row of a table in pages of 1000 (PostgREST's default cap). */
async function all<T>(table: string, cols = "*", order = "created_at"): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db().from(table).select(cols).order(order, { ascending: false }).range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < 1000) return out;
  }
}

type InvoiceRow = { id: string; user_id: string; subscription_id: string | null; number: string; plan: "pro_monthly" | "pro_yearly"; amount: number; status: string; method: Payment["method"]; paid_at: string | null; created_at: string; store_ref: string | null };
type UsageRow = { user_id: string | null; feature: "summary" | "ask" | "wrap" | "analysis"; model: string; cost: number; created_at: string };

function subStatus(s: SubscriptionRow["status"]): Subscription["status"] {
  if (s === "trialing" || s === "pending") return "trial";
  if (s === "past_due") return "past_due";
  if (s === "canceled" || s === "expired") return "cancelled";
  return "active";
}

export const dbSnapshot = cache(async (): Promise<AdminSnapshot> => {
  const nowIso = new Date().toISOString();
  const NOW = Date.now();
  const since90 = new Date(NOW - 90 * DAY).toISOString();

  const [profiles, users, subs, invoices, usage, otherCosts, categories, sources, news, pubs, feedback, admins, audit, topics, announcements, tickets, storyFb, settings] =
    await Promise.all([
      all<ProfileRow & { last_active_at: string; notes: string }>("profiles"),
      db().auth.admin.listUsers({ perPage: 1000 }).then((r) => r.data?.users ?? []),
      all<SubscriptionRow>("subscriptions"),
      all<InvoiceRow>("invoices"),
      db().from("ai_usage").select("user_id,feature,model,cost,created_at").gte("created_at", since90).limit(50000).then((r) => (r.data ?? []) as UsageRow[]),
      db().from("other_costs").select("*").then((r) => (r.data ?? []) as (OtherCost & { amount: number })[]),
      db().from("news_categories").select("*").order("sort").then((r) => r.data ?? []),
      db().from("news_sources").select("*").order("name").then((r) => r.data ?? []),
      db().from("news_items").select("id,original_title,original_lang,headline,summary_lead:summary->0->>text,draft_summary,source_id,category_id,topics,status,importance,fetched_at,summarized_at,scheduled_for,published_at,channels,views_web,views_app,push_opens,model,auto_scheduled,pinned,flagged,flag_reason,summary_error,source_url").gte("fetched_at", since90).order("fetched_at", { ascending: false }).limit(5000).then((r) => r.data ?? []),
      db().from("publications").select("*").gte("published_at", since90).then((r) => r.data ?? []),
      all<{ id: string; user_id: string | null; vote: "up" | "down"; comment: string; target: AiFeedback["target"]; related_title: string; news_id: string | null; question: string | null; model: string; reviewed: boolean; created_at: string }>("ai_feedback"),
      db().from("admin_users").select("*").then((r) => r.data ?? []),
      db().from("audit_events").select("*").order("at", { ascending: false }).limit(2000).then((r) => r.data ?? []),
      db().from("topics").select("id,category_id,name,enabled,sort").order("sort").then((r) => r.data ?? []),
      db().from("announcements").select("*").order("created_at", { ascending: false }).then((r) => r.data ?? []),
      all<{ id: string; user_id: string | null; name: string; email: string; subject: string; body: string; category: Ticket["category"]; status: Ticket["status"]; created_at: string; updated_at: string; replies: Ticket["replies"] }>("tickets"),
      db().from("story_feedback").select("helpful,created_at").gte("created_at", since90).then((r) => r.data ?? []),
      getSettings(),
    ]);

  const emailOf = new Map(users.map((u) => [u.id, u.email ?? ""]));
  const providerOf = new Map(users.map((u) => [u.id, (u.app_metadata?.provider as string) ?? ""]));
  const latestSub = new Map<string, SubscriptionRow>();
  for (const s of subs) if (!latestSub.has(s.user_id)) latestSub.set(s.user_id, s); // subs are newest first

  const members: Member[] = profiles.map((p) => {
    const s = latestSub.get(p.id);
    const pro = !!s && grantsPro(s);
    return {
      id: p.id,
      name: p.name || p.nickname || "(ไม่มีชื่อ)",
      nickname: p.nickname,
      email: p.email ?? emailOf.get(p.id) ?? "",
      phone: p.phone ?? "",
      plan: pro ? "pro" : "free",
      status: p.status,
      signupAt: p.created_at,
      lastActiveAt: p.last_active_at,
      platform: p.platform,
      topics: p.topics,
      billingCycle: s ? (s.plan === "pro_yearly" ? "yearly" : "monthly") : null,
      renewalAt: pro && s && !s.cancel_at_period_end ? s.current_period_end : null,
      trialEndsAt: pro && s?.status === "trialing" ? s.trial_ends_at : null,
      notes: p.notes ?? "",
    };
  });
  void providerOf;
  const nameOf = new Map(members.map((m) => [m.id, m.name]));
  const memberOf = new Map(members.map((m) => [m.id, m]));

  const subscriptions: Subscription[] = subs.map((s) => ({
    id: s.id,
    memberId: s.user_id,
    plan: "pro",
    cycle: s.plan === "pro_yearly" ? "yearly" : "monthly",
    status: s.cancel_at_period_end && grantsPro(s) ? "cancelled" : subStatus(s.status),
    amount: s.plan === "pro_yearly" ? settings.prices.yearly : settings.prices.monthly,
    startedAt: s.started_at,
    endedAt: s.ended_at ?? (s.cancel_at_period_end ? s.current_period_end : null),
    renewalAt: grantsPro(s) && !s.cancel_at_period_end ? s.current_period_end : null,
  }));

  const payments: Payment[] = invoices
    .filter((i) => i.status === "paid" || i.status === "failed" || i.status === "refunded")
    .map((i) => ({
      id: i.id,
      memberId: i.user_id,
      memberName: nameOf.get(i.user_id) ?? i.user_id,
      email: memberOf.get(i.user_id)?.email ?? "",
      status: i.status === "paid" ? "success" : (i.status as "failed" | "refunded"),
      method: i.method,
      amount: Number(i.amount),
      plan: "pro",
      cycle: i.plan === "pro_yearly" ? "yearly" : "monthly",
      paidAt: i.paid_at ?? i.created_at,
      reference: i.number,
    }));

  // AI cost rows by Bangkok day × model × feature.
  const aiMap = new Map<string, AiCostRow>();
  for (const u of usage) {
    const date = bkkDateKey(u.created_at);
    const k = `${date}|${u.model}|${u.feature}`;
    const row = aiMap.get(k) ?? { date, model: u.model, feature: u.feature, requests: 0, cost: 0 };
    row.requests += 1;
    row.cost = satang(row.cost + Number(u.cost));
    aiMap.set(k, row);
  }
  const aiCosts = [...aiMap.values()].sort((a, b) => (a.date < b.date ? -1 : 1));

  const newsItems: AdminNewsItem[] = news.map((n: any) => ({
    id: n.id,
    originalTitle: n.original_title,
    // List view only: the article text and full summary load per story (newsItemFull), which keeps
    // every admin page small enough for the Worker's memory and CPU limits.
    originalBody: "",
    originalLang: n.original_lang,
    headline: n.headline,
    summary: n.summary_lead ?? "",
    keyPoints: [],
    draftSummary: n.draft_summary ?? "",
    draftPoints: [],
    sourceId: n.source_id ?? "",
    categoryId: n.category_id ?? "",
    topics: n.topics ?? [],
    status: n.status,
    importance: n.importance,
    fetchedAt: n.fetched_at,
    summarizedAt: n.summarized_at,
    scheduledFor: n.scheduled_for,
    publishedAt: n.published_at,
    channels: n.channels ?? [],
    viewsWeb: n.views_web,
    viewsApp: n.views_app,
    pushOpens: n.push_opens,
    model: n.model,
    autoScheduled: n.auto_scheduled,
    pinned: n.pinned,
    flagged: n.flagged,
    flagReason: n.flag_reason,
    summaryError: n.summary_error,
    sourceUrl: n.source_url,
  }));

  const today = bkkDateKey(nowIso);
  const cats: NewsCategory[] = categories.map((c: any) => ({ id: c.id, nameTh: c.name_th, description: c.description, slots: c.slots, requireReview: c.require_review, enabled: c.enabled }));
  const srcs: NewsSource[] = sources.map((s: any) => ({
    id: s.id,
    name: s.name,
    kind: s.kind,
    url: s.feed_url || s.url,
    status: s.status,
    lastFetchAt: s.last_fetch_at ?? s.created_at,
    lastError: s.last_error,
    requireReview: s.require_review,
    fetchedToday: newsItems.filter((n) => n.sourceId === s.id && bkkDateKey(n.fetchedAt) === today).length,
  }));

  const publications: Publication[] = pubs.map((p: any) => ({ id: p.id, newsId: p.news_id, channel: p.channel, publishedAt: p.published_at, views: p.views, status: p.status }));

  // 30 daily points.
  const dates: string[] = [];
  for (let i = 29; i >= 0; i--) dates.push(bkkDateKey(new Date(NOW - i * DAY).toISOString()));
  let cumulative = members.filter((m) => bkkDateKey(m.signupAt) < dates[0]).length;
  const daily: DailyPoint[] = dates.map((date) => {
    const signups = members.filter((m) => bkkDateKey(m.signupAt) === date).length;
    cumulative += signups;
    const paid = payments.filter((p) => bkkDateKey(p.paidAt) === date);
    const fb = storyFb.filter((f: any) => bkkDateKey(f.created_at) === date);
    const dayAi = aiCosts.filter((r) => r.date === date);
    return {
      date,
      signups,
      cumulativeMembers: cumulative,
      revenue: satang(paid.filter((p) => p.status === "success").reduce((s, p) => s + p.amount, 0) - paid.filter((p) => p.status === "refunded").reduce((s, p) => s + p.amount, 0)),
      aiCost: satang(dayAi.reduce((s, r) => s + r.cost, 0)),
      newsIngested: newsItems.filter((n) => bkkDateKey(n.fetchedAt) === date).length,
      aiRequests: dayAi.reduce((s, r) => s + r.requests, 0),
      satisfaction: fb.length ? fb.filter((f: any) => f.helpful).length / fb.length : 0,
    };
  });

  const month = bkkMonthKey(nowIso);
  const inMonth = (iso: string) => bkkMonthKey(iso) === month;
  const revenueMonth = satang(payments.filter((p) => inMonth(p.paidAt) && p.status === "success").reduce((s, p) => s + p.amount, 0) - payments.filter((p) => inMonth(p.paidAt) && p.status === "refunded").reduce((s, p) => s + p.amount, 0));
  const refundsMonth = satang(payments.filter((p) => inMonth(p.paidAt) && p.status === "refunded").reduce((s, p) => s + p.amount, 0));
  const failedMonth = payments.filter((p) => inMonth(p.paidAt) && p.status === "failed").length;
  const aiCostMonth = satang(aiCosts.filter((r) => r.date.startsWith(month)).reduce((s, r) => s + r.cost, 0));
  const oc: OtherCost[] = otherCosts.map((c) => ({ ...c, amount: Number(c.amount) }));
  const otherCostMonth = oc.filter((c) => c.month === month).reduce((s, c) => s + c.amount, 0);
  const proCount = members.filter((m) => m.plan === "pro").length;
  const paying = [...latestSub.values()].filter((s) => s.status === "active" && grantsPro(s) && !s.cancel_at_period_end);
  const mrr = satang(paying.reduce((s, x) => s + (x.plan === "pro_yearly" ? settings.prices.yearly / 12 : settings.prices.monthly), 0));
  const cancelled30 = subs.filter((s) => (s.status === "canceled" || s.status === "expired") && s.ended_at && NOW - Date.parse(s.ended_at) <= 30 * DAY).length;
  const total = members.length || 1;
  const kpis: Kpis = {
    totalMembers: members.length,
    newToday: members.filter((m) => bkkDateKey(m.signupAt) === today).length,
    new7d: members.filter((m) => NOW - Date.parse(m.signupAt) <= 7 * DAY).length,
    new30d: members.filter((m) => NOW - Date.parse(m.signupAt) <= 30 * DAY).length,
    dau: members.filter((m) => NOW - Date.parse(m.lastActiveAt) <= DAY).length,
    mau: members.filter((m) => NOW - Date.parse(m.lastActiveAt) <= 30 * DAY).length,
    proCount,
    freeCount: members.length - proCount,
    conversion: members.length ? proCount / members.length : 0,
    mrr,
    arr: satang(mrr * 12),
    arpu: satang(mrr / total),
    revenueMonth,
    refundsMonth,
    failedMonth,
    aiCostMonth,
    otherCostMonth,
    grossMargin: revenueMonth > 0 ? (revenueMonth - aiCostMonth) / revenueMonth : 0,
    profit: satang(revenueMonth - aiCostMonth - otherCostMonth),
    churn: paying.length + cancelled30 ? cancelled30 / (paying.length + cancelled30) : 0,
  };

  const alerts: AlertItem[] = [];
  const failedPay = payments.filter((p) => p.status === "failed" && NOW - Date.parse(p.paidAt) <= 7 * DAY).length;
  if (failedPay) alerts.push({ id: "pay", tone: "danger", title: `การชำระเงินไม่สำเร็จ ${failedPay} รายการ (7 วัน)`, detail: "ตรวจสมาชิกที่ตัดเงินไม่ผ่าน ระบบผ่อนผันให้ 3 วันก่อนกลับเป็น Free", href: "/admin/payments" });
  for (const s of srcs.filter((x) => x.status === "error")) alerts.push({ id: `src-${s.id}`, tone: "danger", title: `แหล่งข่าว ${s.name} ดึงไม่ได้`, detail: s.lastError ?? "", href: "/admin/news/sources" });
  const summaryFailed = newsItems.filter((n) => n.status === "summary_failed").length;
  if (summaryFailed) alerts.push({ id: "sum", tone: "warning", title: `สรุปข่าวไม่สำเร็จ ${summaryFailed} รายการ`, detail: "ข่าวเหล่านี้ไม่ถูกส่งเข้าสล็อตอัตโนมัติ", href: "/admin/news" });
  const needsReview = newsItems.filter((n) => n.status === "needs_review").length;
  if (needsReview) alerts.push({ id: "rev", tone: "warning", title: `รอตรวจ ${needsReview} รายการ`, detail: "หมวดหรือแหล่งข่าวที่เปิดบังคับตรวจ", href: "/admin/news" });
  if (!process.env.GEMINI_API_KEY) alerts.push({ id: "gemini-key", tone: "warning", title: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY", detail: "ระบบสรุปข่าวอัตโนมัติ (Gemini) ยังทำงานไม่ได้ จนกว่าจะใส่ key", href: "/admin/news" });
  if (!process.env.ANTHROPIC_API_KEY) alerts.push({ id: "ai-key", tone: "warning", title: "ยังไม่ได้ตั้งค่า ANTHROPIC_API_KEY", detail: "ฟีเจอร์ถาม AI ยังทำงานไม่ได้ จนกว่าจะใส่ key", href: "/admin/settings" });

  const adminUsers: AdminUser[] = admins.map((a: any) => ({ id: a.id, name: a.name || a.email, email: a.email, role: a.role, lastSeenAt: a.last_seen_at ?? a.created_at, status: a.status }));
  const auditEvents: AuditEvent[] = audit.map((e: any) => ({ id: e.id, at: e.at, actor: e.actor, actorRole: e.actor_role, action: e.action, target: e.target, detail: e.detail }));

  const catTh = new Map(cats.map((c) => [c.id, c.nameTh]));
  const adminTopics: AdminTopic[] = topics.map((t: any) => ({
    id: t.id,
    groupId: t.category_id,
    groupTh: catTh.get(t.category_id) ?? t.category_id,
    name: t.name,
    enabled: t.enabled,
    followers: members.filter((m) => m.topics.includes(t.category_id)).length,
  }));

  const anns: Announcement[] = announcements.map((a: any) => ({ id: a.id, title: a.title, body: a.body, audience: a.audience, channels: a.channels, status: a.status, scheduledFor: a.scheduled_for, sentAt: a.sent_at }));
  const tks: Ticket[] = tickets.map((t) => ({ id: t.id, memberId: t.user_id ?? "", memberName: (t.user_id && nameOf.get(t.user_id)) || t.name, email: t.email, subject: t.subject, body: t.body, category: t.category, status: t.status, createdAt: t.created_at, updatedAt: t.updated_at, replies: t.replies ?? [] }));
  const fbs: AiFeedback[] = feedback.map((f) => ({ id: f.id, memberId: f.user_id ?? "", memberName: (f.user_id && nameOf.get(f.user_id)) || "(ลบบัญชีแล้ว)", vote: f.vote, comment: f.comment, target: f.target, relatedTitle: f.related_title, newsId: f.news_id, question: f.question, model: f.model, createdAt: f.created_at, reviewed: f.reviewed }));

  return {
    now: nowIso,
    members,
    subscriptions,
    payments,
    daily,
    aiCosts,
    otherCosts: oc,
    categories: cats,
    sources: srcs,
    news: newsItems,
    publications,
    feedback: fbs,
    admins: adminUsers,
    audit: auditEvents,
    topics: adminTopics,
    announcements: anns,
    tickets: tks,
    settings,
    kpis,
    alerts,
  };
});

/** Per-member AI usage for the member page (last 90 days). */
export async function dbUsageFor(memberId: string): Promise<MemberAiUsage[]> {
  const { data } = await db().from("ai_usage").select("feature,cost").eq("user_id", memberId).gte("created_at", new Date(Date.now() - 90 * DAY).toISOString()).limit(20000);
  const out: Record<string, MemberAiUsage> = {
    summary: { feature: "summary", requests: 0, cost: 0 },
    ask: { feature: "ask", requests: 0, cost: 0 },
    wrap: { feature: "wrap", requests: 0, cost: 0 },
    analysis: { feature: "analysis", requests: 0, cost: 0 },
  };
  for (const r of data ?? []) {
    const o = out[r.feature];
    if (!o) continue;
    o.requests += 1;
    o.cost = satang(o.cost + Number(r.cost));
  }
  return Object.values(out);
}

/** The heavy fields of one story, for the editor. */
export async function newsItemFull(id: string): Promise<Pick<AdminNewsItem, "originalBody" | "summary" | "keyPoints" | "draftSummary" | "draftPoints"> | null> {
  const { data: n } = await db().from("news_items").select("original_body,summary,key_points,draft_summary,draft_points").eq("id", id).maybeSingle();
  if (!n) return null;
  return {
    originalBody: n.original_body ?? "",
    summary: Array.isArray(n.summary) ? n.summary.map((p: { text: string }) => p.text).join("\n\n") : "",
    keyPoints: n.key_points ?? [],
    draftSummary: n.draft_summary ?? "",
    draftPoints: n.draft_points ?? [],
  };
}
