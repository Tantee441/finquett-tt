// Async data-access layer. The bodies read the mock snapshot today.
// Swap the bodies for Supabase and keep these function signatures.
//
// Suggested tables: members, member_topics, member_notes, subscriptions, payments,
// ai_usage_daily, operating_costs, news_categories, news_publish_slots, news_sources,
// news_items, news_item_topics, publications, ai_feedback, admin_users, audit_log,
// topics, announcements, support_tickets, app_settings.
// News statuses: fetched | summarized | scheduled | published | summary_failed | needs_review | hidden.
// require_review on news_categories and news_sources defaults to false (auto-publish).
import { PERMISSIONS } from "./labels";
import { getSnapshot, usageFor } from "./mock";
import type { AdminSnapshot, MemberDetail, NewsStatus, PermRow } from "./types";

function clone<T>(value: T): T {
  return structuredClone(value);
}

const PIPELINE: NewsStatus[] = ["fetched", "summarized", "scheduled", "published", "summary_failed", "needs_review", "hidden"];

export async function getDashboard() {
  const s = getSnapshot();
  const recentSignups = [...s.members].sort((a, b) => Date.parse(b.signupAt) - Date.parse(a.signupAt)).slice(0, 6);
  const recentPayments = [...s.payments].sort((a, b) => Date.parse(b.paidAt) - Date.parse(a.paidAt)).slice(0, 6);
  const pipeline = PIPELINE.map((status) => ({ status, count: s.news.filter((n) => n.status === status).length }));
  return clone({ now: s.now, kpis: s.kpis, daily: s.daily, alerts: s.alerts, recentSignups, recentPayments, pipeline });
}

export async function listMembers() {
  const s = getSnapshot();
  return clone([...s.members].sort((a, b) => Date.parse(b.signupAt) - Date.parse(a.signupAt)));
}

export async function getMember(id: string): Promise<MemberDetail | null> {
  const s = getSnapshot();
  const member = s.members.find((m) => m.id === id);
  if (!member) return null;
  return clone({
    member,
    subscriptions: s.subscriptions.filter((x) => x.memberId === id),
    payments: s.payments.filter((x) => x.memberId === id),
    feedback: s.feedback.filter((x) => x.memberId === id),
    aiUsage: usageFor(member),
  });
}

export async function getPayments() {
  const s = getSnapshot();
  return clone({
    now: s.now,
    kpis: s.kpis,
    payments: [...s.payments].sort((a, b) => Date.parse(b.paidAt) - Date.parse(a.paidAt)),
    subscriptions: s.subscriptions,
    members: s.members,
  });
}

export async function getCosts() {
  const s = getSnapshot();
  return clone({ now: s.now, kpis: s.kpis, ai: s.aiCosts, other: s.otherCosts, daily: s.daily });
}

/** Monitoring desk: queue, slots, failures, and the items behind them. */
export async function getNewsDesk() {
  const s = getSnapshot();
  return clone({
    now: s.now,
    categories: s.categories,
    sources: s.sources,
    news: s.news,
    publications: s.publications,
    topics: s.topics,
  });
}

export async function getFeedback() {
  const s = getSnapshot();
  const rows = [...s.feedback].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const up = rows.filter((r) => r.vote === "up").length;
  return clone({ rows, daily: s.daily, up, down: rows.length - up });
}

export async function getAdminDesk() {
  const s = getSnapshot();
  const matrix: PermRow[] = PERMISSIONS;
  return clone({ admins: s.admins, matrix });
}

export async function getAudit() {
  return clone([...getSnapshot().audit].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)));
}

export async function getTopics() {
  return clone(getSnapshot().topics);
}

export async function getAnnouncements() {
  return clone(getSnapshot().announcements);
}

export async function getTickets() {
  const s = getSnapshot();
  return clone([...s.tickets].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)));
}

export async function getSettings() {
  return clone(getSnapshot().settings);
}

export type DashboardData = Awaited<ReturnType<typeof getDashboard>>;
export type PaymentsData = Awaited<ReturnType<typeof getPayments>>;
export type CostsData = Awaited<ReturnType<typeof getCosts>>;
export type NewsDesk = Awaited<ReturnType<typeof getNewsDesk>>;
export type FeedbackData = Awaited<ReturnType<typeof getFeedback>>;
export type AdminDesk = Awaited<ReturnType<typeof getAdminDesk>>;

export type { AdminSnapshot };
