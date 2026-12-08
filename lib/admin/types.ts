// Admin backoffice types. Shaped so a later Supabase adapter can return the same objects.
// Money is Thai baht. Timestamps are ISO-8601.

export type Plan = "free" | "pro";
export type MemberStatus = "active" | "suspended";
export type Platform = "ios" | "android" | "web";
export type BillingCycle = "monthly" | "yearly";
export type PaymentStatus = "success" | "failed" | "refunded";
export type PaymentMethod = "card" | "promptpay" | "apple" | "google";
export type SubStatus = "trial" | "active" | "cancelled" | "past_due";

/**
 * Automatic pipeline: fetched → summarized → scheduled → published.
 * `needs_review` and `summary_failed` are exceptions. `hidden` is an admin unpublish.
 */
export type NewsStatus = "fetched" | "summarized" | "scheduled" | "published" | "summary_failed" | "needs_review" | "hidden";
export type Channel = "web" | "app" | "push";
export type SourceHealth = "ok" | "error" | "paused" | "blocked";

export type AiFeature = "summary" | "ask" | "wrap" | "analysis";
export type AdminRole = "super" | "admin" | "support" | "viewer";
export type TicketStatus = "open" | "pending" | "resolved";
export type TicketCategory = "billing" | "account" | "content" | "bug" | "other";
export type AnnouncementStatus = "draft" | "scheduled" | "sent";

export interface Member {
  id: string;
  name: string;
  nickname: string;
  email: string;
  phone: string;
  plan: Plan;
  status: MemberStatus;
  signupAt: string;
  lastActiveAt: string;
  platform: Platform;
  topics: string[];
  billingCycle: BillingCycle | null;
  renewalAt: string | null;
  trialEndsAt: string | null;
  notes: string;
}

export interface Subscription {
  id: string;
  memberId: string;
  plan: Plan;
  cycle: BillingCycle;
  status: SubStatus;
  amount: number;
  startedAt: string;
  endedAt: string | null;
  renewalAt: string | null;
}

export interface Payment {
  id: string;
  memberId: string;
  memberName: string;
  email: string;
  status: PaymentStatus;
  method: PaymentMethod;
  amount: number;
  plan: Plan;
  cycle: BillingCycle | null;
  paidAt: string;
  reference: string;
}

export interface DailyPoint {
  date: string;
  signups: number;
  cumulativeMembers: number;
  revenue: number;
  aiCost: number;
  newsIngested: number;
  aiRequests: number;
  satisfaction: number;
}

export interface AiCostRow {
  date: string;
  model: string;
  feature: AiFeature;
  requests: number;
  cost: number;
}

export interface OtherCost {
  id: string;
  label: string;
  category: "hosting" | "domain" | "store" | "email" | "other";
  amount: number;
  month: string;
  note: string;
}

export interface NewsCategory {
  id: string;
  nameTh: string;
  description: string;
  /** Local times in Asia/Bangkok, HH:mm. The scheduler drops items into the next slot. */
  slots: string[];
  /**
   * Exception to the automatic flow. Off by default.
   * When on, summarized items wait in `needs_review` instead of the next slot.
   */
  requireReview: boolean;
  enabled: boolean;
}

export interface NewsSource {
  id: string;
  name: string;
  kind: string;
  url: string;
  status: SourceHealth;
  lastFetchAt: string;
  lastError: string | null;
  /** Off by default. When on, items from this source wait for a person. */
  requireReview: boolean;
  fetchedToday: number;
}

export interface AdminNewsItem {
  id: string;
  originalTitle: string;
  originalBody: string;
  originalLang: "th" | "en";
  /** Working headline. Empty until the item leaves `fetched` if the editor has not applied a draft. */
  headline: string;
  summary: string;
  keyPoints: string[];
  /** Pre-filled AI draft used when an editor runs "สรุปด้วย AI" on a fetched item. */
  draftSummary: string;
  draftPoints: string[];
  sourceId: string;
  categoryId: string;
  topics: string[];
  status: NewsStatus;
  importance: 1 | 2 | 3;
  fetchedAt: string;
  summarizedAt: string | null;
  scheduledFor: string | null;
  publishedAt: string | null;
  channels: Channel[];
  viewsWeb: number;
  viewsApp: number;
  pushOpens: number;
  model: string | null;
  /** Placed on the next slot without a person approving it. */
  autoScheduled: boolean;
  pinned: boolean;
  flagged: boolean;
  flagReason: string | null;
  summaryError: string | null;
  sourceUrl: string;
}

export interface Publication {
  id: string;
  newsId: string;
  channel: Channel;
  publishedAt: string;
  views: number;
  status: "sent" | "failed";
}

export interface AiFeedback {
  id: string;
  memberId: string;
  memberName: string;
  vote: "up" | "down";
  comment: string;
  target: AiFeature;
  relatedTitle: string;
  newsId: string | null;
  question: string | null;
  model: string;
  createdAt: string;
  reviewed: boolean;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  lastSeenAt: string;
  status: "active" | "invited";
}

export interface AuditEvent {
  id: string;
  at: string;
  actor: string;
  actorRole: AdminRole;
  action: string;
  target: string;
  detail: string;
}

export interface AdminTopic {
  id: string;
  groupId: string;
  groupTh: string;
  name: string;
  enabled: boolean;
  followers: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: "all" | "free" | "pro";
  channels: Channel[];
  status: AnnouncementStatus;
  scheduledFor: string | null;
  sentAt: string | null;
}

export interface Ticket {
  id: string;
  memberId: string;
  memberName: string;
  email: string;
  subject: string;
  body: string;
  category: TicketCategory;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  replies?: { at: string; by: string; body: string }[];
}

export interface AppSettings {
  prices: { monthly: number; yearly: number; trialDays: number };
  limits: {
    free: { topics: number; historyDays: number; askPerDay: number };
    pro: { topics: number | null; historyDays: number | null; askPerDay: number | null };
  };
  flags: {
    realtimeNews: boolean;
    financeWrap: boolean;
    adsForFree: boolean;
    askAi: boolean;
    signupOpen: boolean;
    maintenanceMode: boolean;
  };
}

export interface Kpis {
  totalMembers: number;
  newToday: number;
  new7d: number;
  new30d: number;
  dau: number;
  mau: number;
  proCount: number;
  freeCount: number;
  conversion: number;
  mrr: number;
  arr: number;
  arpu: number;
  revenueMonth: number;
  refundsMonth: number;
  failedMonth: number;
  aiCostMonth: number;
  otherCostMonth: number;
  grossMargin: number;
  profit: number;
  churn: number;
}

export interface AlertItem {
  id: string;
  tone: "danger" | "warning";
  title: string;
  detail: string;
  href: string;
}

export interface MemberAiUsage {
  feature: AiFeature;
  requests: number;
  cost: number;
}

/** A page of rows, shaped like Supabase `.range()` plus an exact count. */
export interface PageResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ListQuery<F> {
  page?: number;
  pageSize?: number;
  filters?: F;
  sort?: { field: string; dir: "asc" | "desc" };
}

export interface MemberDetail {
  member: Member;
  subscriptions: PageResult<Subscription>;
  payments: PageResult<Payment>;
  feedback: PageResult<AiFeedback>;
  aiUsage: MemberAiUsage[];
}

export interface AdminSnapshot {
  now: string;
  members: Member[];
  subscriptions: Subscription[];
  payments: Payment[];
  daily: DailyPoint[];
  aiCosts: AiCostRow[];
  otherCosts: OtherCost[];
  categories: NewsCategory[];
  sources: NewsSource[];
  news: AdminNewsItem[];
  publications: Publication[];
  feedback: AiFeedback[];
  admins: AdminUser[];
  audit: AuditEvent[];
  topics: AdminTopic[];
  announcements: Announcement[];
  tickets: Ticket[];
  settings: AppSettings;
  kpis: Kpis;
  alerts: AlertItem[];
}

export type PermLevel = "edit" | "view" | "none";

export interface PermRow {
  key: string;
  label: string;
  levels: Record<AdminRole, PermLevel>;
}
