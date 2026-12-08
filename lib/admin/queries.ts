// Async data-access layer. Bodies read the mock snapshot today.
// Swap the bodies for Supabase. Keep the signatures: each list takes
// { page, pageSize, filters, sort } and returns { items, total, page, pageSize }
// so the adapter can call `.range((page - 1) * pageSize, page * pageSize - 1)` and a count.
// pageSize defaults to PAGE_SIZE (20) in lib/admin/page.ts.
import { bkkDateKey } from "./format";
import { PERMISSIONS } from "./labels";
import { getSnapshot as mockSnapshot, usageFor as mockUsageFor } from "./mock";
import { supabaseEnabled } from "@/lib/supabase/env";
import type { AdminSnapshot, MemberAiUsage } from "./types";

/** Supabase snapshot (one per request) when configured, the mock otherwise. */
export async function getSnapshot(): Promise<AdminSnapshot> {
  if (!supabaseEnabled()) return mockSnapshot();
  const { dbSnapshot } = await import("./db-snapshot");
  return dbSnapshot();
}

async function usageFor(member: Member): Promise<MemberAiUsage[]> {
  if (!supabaseEnabled()) return mockUsageFor(member);
  const { dbUsageFor } = await import("./db-snapshot");
  return dbUsageFor(member.id);
}
import { paginate } from "./page";
import { bySort } from "./search";
import type { AiFeedback, ListQuery, Member, MemberDetail, NewsStatus, PageResult, Payment, PermRow, Subscription } from "./types";

function clone<T>(value: T): T {
  return structuredClone(value);
}

const PIPELINE: NewsStatus[] = ["fetched", "summarized", "scheduled", "published", "summary_failed", "needs_review", "hidden"];

function blank(value: string | undefined) {
  return !value || value === "all";
}

export interface MemberFilters {
  q?: string;
  plan?: string;
  status?: string;
  from?: string;
  to?: string;
}

export interface PaymentFilters {
  status?: string;
  method?: string;
  plan?: string;
}

export interface NewsFilters {
  q?: string;
  status?: string;
  categoryId?: string;
  sourceId?: string;
  flagged?: string;
}

export interface AuditFilters {
  q?: string;
  role?: string;
}

async function memberRows(filters: MemberFilters = {}, sort: { field: string; dir: "asc" | "desc" } = { field: "signupAt", dir: "desc" }) {
  const q = (filters.q ?? "").trim().toLowerCase();
  const rows = (await getSnapshot()).members.filter((m) => {
    if (!blank(filters.plan) && m.plan !== filters.plan) return false;
    if (!blank(filters.status) && m.status !== filters.status) return false;
    const day = bkkDateKey(m.signupAt);
    if (filters.from && day < filters.from) return false;
    if (filters.to && day > filters.to) return false;
    if (!q) return true;
    return [m.name, m.nickname, m.email, m.phone].some((v) => v.toLowerCase().includes(q));
  });
  return bySort(rows, sort.field, sort.dir, (m, field) => {
    if (field === "name") return m.name;
    if (field === "lastActiveAt") return m.lastActiveAt;
    if (field === "plan") return m.plan;
    return m.signupAt;
  });
}

export async function listMembers(query: ListQuery<MemberFilters> = {}): Promise<PageResult<Member>> {
  const sort = query.sort ?? { field: "signupAt", dir: "desc" as const };
  return clone(paginate(await memberRows(query.filters, sort), query));
}

export async function listMemberIds() {
  return (await getSnapshot()).members.map((m) => m.id);
}

export async function getMember(
  id: string,
  lists: {
    payments?: ListQuery<Record<string, never>>;
    subscriptions?: ListQuery<Record<string, never>>;
    feedback?: ListQuery<Record<string, never>>;
  } = {},
): Promise<MemberDetail | null> {
  const s = await getSnapshot();
  const member = s.members.find((m) => m.id === id);
  if (!member) return null;
  const paySort = lists.payments?.sort ?? { field: "paidAt", dir: "desc" as const };
  const subSort = lists.subscriptions?.sort ?? { field: "startedAt", dir: "desc" as const };
  const fbSort = lists.feedback?.sort ?? { field: "createdAt", dir: "desc" as const };
  const payments = bySort(
    s.payments.filter((p) => p.memberId === id),
    paySort.field,
    paySort.dir,
    (p, field) => (field === "amount" ? p.amount : p.paidAt),
  );
  const subscriptions = bySort(
    s.subscriptions.filter((x) => x.memberId === id),
    subSort.field,
    subSort.dir,
    (x) => x.startedAt,
  );
  const feedback = bySort(
    s.feedback.filter((f) => f.memberId === id),
    fbSort.field,
    fbSort.dir,
    (f) => f.createdAt,
  );
  return clone({
    member,
    payments: paginate(payments, lists.payments),
    subscriptions: paginate(subscriptions, lists.subscriptions),
    feedback: paginate(feedback, lists.feedback),
    aiUsage: await usageFor(member),
  });
}

export async function getPaymentSummary() {
  const s = await getSnapshot();
  return clone({ now: s.now, kpis: s.kpis });
}

export async function listPayments(query: ListQuery<PaymentFilters> = {}): Promise<PageResult<Payment>> {
  const f = query.filters ?? {};
  const sort = query.sort ?? { field: "paidAt", dir: "desc" as const };
  const rows = (await getSnapshot()).payments.filter((p) => {
    if (!blank(f.status) && p.status !== f.status) return false;
    if (!blank(f.method) && p.method !== f.method) return false;
    if (!blank(f.plan) && p.plan !== f.plan) return false;
    return true;
  });
  const ordered = bySort(rows, sort.field, sort.dir, (p, field) => (field === "amount" ? p.amount : field === "memberName" ? p.memberName : p.paidAt));
  return clone(paginate(ordered, query));
}

export async function listSubscriptions(query: ListQuery<Record<string, never>> = {}): Promise<PageResult<Subscription & { memberName: string }>> {
  const s = await getSnapshot();
  const sort = query.sort ?? { field: "renewalAt", dir: "asc" as const };
  const rows = s.subscriptions.map((sub) => ({ ...sub, memberName: s.members.find((m) => m.id === sub.memberId)?.name ?? sub.memberId }));
  const ordered = bySort(rows, sort.field, sort.dir, (row, field) => {
    if (field === "memberName") return row.memberName;
    if (field === "amount") return row.amount;
    return row.renewalAt ?? row.endedAt ?? row.startedAt;
  });
  return clone(paginate(ordered, query));
}

export async function getDashboard() {
  const s = await getSnapshot();
  const recentSignups = [...s.members].sort((a, b) => Date.parse(b.signupAt) - Date.parse(a.signupAt)).slice(0, 6);
  const recentPayments = [...s.payments].sort((a, b) => Date.parse(b.paidAt) - Date.parse(a.paidAt)).slice(0, 6);
  const pipeline = PIPELINE.map((status) => ({ status, count: s.news.filter((n) => n.status === status).length }));
  return clone({ now: s.now, kpis: s.kpis, daily: s.daily, alerts: s.alerts, recentSignups, recentPayments, pipeline });
}

export async function getCosts() {
  const s = await getSnapshot();
  return clone({ now: s.now, kpis: s.kpis, ai: s.aiCosts, other: s.otherCosts, daily: s.daily });
}

/** Unpaged desk for the monitor, the week calendar, and the editor. */
/** The news desk with one story's full text filled in (the desk itself carries list fields only). */
export async function getNewsDeskFor(id: string) {
  const desk = await getNewsDesk();
  const i = desk.news.findIndex((n) => n.id === id);
  if (i < 0) return null;
  if (supabaseEnabled()) {
    const { newsItemFull } = await import("./db-snapshot");
    const full = await newsItemFull(id);
    if (full) desk.news[i] = { ...desk.news[i], ...full };
  }
  return desk;
}

export async function getNewsDesk() {
  const s = await getSnapshot();
  return clone({
    now: s.now,
    categories: s.categories,
    sources: s.sources,
    news: s.news,
    publications: s.publications,
    topics: s.topics,
  });
}

async function newsRows(filters: NewsFilters, publishedOnly: boolean) {
  const q = (filters.q ?? "").trim().toLowerCase();
  return (await getSnapshot()).news.filter((n) => {
    if (publishedOnly && n.status !== "published" && n.status !== "hidden") return false;
    if (!blank(filters.status) && n.status !== filters.status) return false;
    if (!blank(filters.categoryId) && n.categoryId !== filters.categoryId) return false;
    if (!blank(filters.sourceId) && n.sourceId !== filters.sourceId) return false;
    if (filters.flagged === "1" && !n.flagged) return false;
    if (!q) return true;
    return `${n.headline} ${n.originalTitle}`.toLowerCase().includes(q);
  });
}

export async function listNewsItems(query: ListQuery<NewsFilters> = {}) {
  const s = await getSnapshot();
  const sort = query.sort ?? { field: "fetchedAt", dir: "desc" as const };
  const ordered = bySort(await newsRows(query.filters ?? {}, false), sort.field, sort.dir, (n, field) => {
    if (field === "status") return n.status;
    if (field === "headline") return n.headline || n.originalTitle;
    return n.scheduledFor ?? n.publishedAt ?? n.fetchedAt;
  });
  return clone({ ...paginate(ordered, query), categories: s.categories, sources: s.sources, now: s.now });
}

export async function listPublishedNews(query: ListQuery<NewsFilters> = {}) {
  const s = await getSnapshot();
  const sort = query.sort ?? { field: "publishedAt", dir: "desc" as const };
  const ordered = bySort(await newsRows(query.filters ?? {}, true), sort.field, sort.dir, (n) => n.publishedAt ?? "");
  return clone({ ...paginate(ordered, query), categories: s.categories });
}

export async function listSources(query: ListQuery<Record<string, never>> = {}) {
  const sort = query.sort ?? { field: "name", dir: "asc" as const };
  const ordered = bySort((await getSnapshot()).sources, sort.field, sort.dir, (src, field) => (field === "fetchedToday" ? src.fetchedToday : src.name));
  return clone(paginate(ordered, query));
}

export async function getFeedback(query: ListQuery<Record<string, never>> = {}) {
  const s = await getSnapshot();
  const sort = query.sort ?? { field: "createdAt", dir: "desc" as const };
  const ordered = bySort(s.feedback, sort.field, sort.dir, (row: AiFeedback, field) => (field === "memberName" ? row.memberName : row.createdAt));
  const up = s.feedback.filter((r) => r.vote === "up").length;
  const unread = s.feedback.filter((r) => !r.reviewed).length;
  return clone({ ...paginate(ordered, query), daily: s.daily, up, down: s.feedback.length - up, unread });
}

export async function getAdminDesk(query: ListQuery<Record<string, never>> = {}) {
  const s = await getSnapshot();
  const sort = query.sort ?? { field: "name", dir: "asc" as const };
  const ordered = bySort(s.admins, sort.field, sort.dir, (a, field) => (field === "lastSeenAt" ? a.lastSeenAt : a.name));
  const matrix: PermRow[] = PERMISSIONS;
  return clone({ admins: paginate(ordered, query), matrix });
}

export async function listAudit(query: ListQuery<AuditFilters> = {}) {
  const f = query.filters ?? {};
  const q = (f.q ?? "").trim().toLowerCase();
  const sort = query.sort ?? { field: "at", dir: "desc" as const };
  const rows = (await getSnapshot()).audit.filter((e) => {
    if (!blank(f.role) && e.actorRole !== f.role) return false;
    if (!q) return true;
    return `${e.actor} ${e.action} ${e.target} ${e.detail}`.toLowerCase().includes(q);
  });
  const ordered = bySort(rows, sort.field, sort.dir, (e, field) => (field === "actor" ? e.actor : e.at));
  return clone(paginate(ordered, query));
}

export async function listTickets(query: ListQuery<Record<string, never>> = {}) {
  const sort = query.sort ?? { field: "createdAt", dir: "desc" as const };
  const ordered = bySort((await getSnapshot()).tickets, sort.field, sort.dir, (t) => t.createdAt);
  return clone(paginate(ordered, query));
}

export async function getTicket(id: string) {
  return clone((await getSnapshot()).tickets.find((t) => t.id === id) ?? null);
}

export async function getTopics() {
  return clone((await getSnapshot()).topics);
}

export async function getAnnouncements() {
  return clone((await getSnapshot()).announcements);
}

export async function getSettings() {
  return clone((await getSnapshot()).settings);
}

export type DashboardData = Awaited<ReturnType<typeof getDashboard>>;
export type CostsData = Awaited<ReturnType<typeof getCosts>>;
export type NewsDesk = Awaited<ReturnType<typeof getNewsDesk>>;
export type NewsListData = Awaited<ReturnType<typeof listNewsItems>>;
export type NewsHistoryData = Awaited<ReturnType<typeof listPublishedNews>>;
export type FeedbackData = Awaited<ReturnType<typeof getFeedback>>;
export type AdminDesk = Awaited<ReturnType<typeof getAdminDesk>>;
export type PaymentSummary = Awaited<ReturnType<typeof getPaymentSummary>>;
