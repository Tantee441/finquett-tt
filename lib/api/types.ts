// Data model from HANDOFF §8. Every page reads data through lib/api, never from JSON directly.

export type Plan = "free" | "pro";
export type Slot = "06:00" | "18:00";
export type Importance = 1 | 2 | 3;
export type ArtKind = "bank" | "line" | "globe" | "bars" | "shield" | "coins";

export interface User {
  id: string;
  name: string;
  nickname: string;
  phone?: string;
  avatarUrl?: string;
  birthDate: string;
  plan: Plan;
  trialEndsAt?: string;
  topics: string[];
  pendingTopics?: string[];
  language: "th" | "en";
  darkMode: boolean;
}

export interface Round {
  date: string;
  slot: Slot;
}

export interface Source {
  ref: number;
  name: string;
  title: string;
  meta: string;
  url: string;
  logoUrl: string | null;
}

export interface ProContent {
  facts: { k: string; v: string }[];
  analysis: {
    summary: string;
    impacts: { tag: "positive" | "negative" | "longterm"; text: string }[];
    watch: string;
  };
  timeline: { date: string; text: string }[];
}

export interface NewsItem {
  id: string;
  round: Round;
  category: string;
  /** Big category id (news_categories.id) the story belongs to. */
  group?: string;
  importance: Importance;
  art: ArtKind;
  title: string;
  /** One-line teaser used on cards */
  teaser?: string;
  translatedFrom?: string;
  readMinutes?: number;
  minutesAgo?: number;
  summary?: { text: string; refs: number[] }[];
  keyPoints?: string[];
  sources?: Source[];
  /** Always null for free users: the API never sends Pro content to them (HANDOFF §6.1) */
  pro?: ProContent | null;
  proCounts?: { facts: number; timeline: number };
}

export interface Wrap {
  period: "weekly" | "monthly";
  range: string;
  title: string;
  stats: { v: string; k: string }[];
  paragraphs: string[];
  themes: { category: string; title: string; summary: string; newsIds: string[] }[];
  market: { name: string; value: string; change: string }[];
  upcoming: { date: string; text: string }[];
}

export interface NotificationItem {
  id: string;
  kind: "round" | "hot" | "wrap" | "system" | "pro";
  title: string;
  body: string;
  at: string;
  href: string;
  read: boolean;
}

export interface NotificationPrefs {
  am: boolean;
  pm: boolean;
  quiet: boolean;
  hot: boolean;
  wrapW: boolean;
  wrapM: boolean;
}

export interface MarketQuote {
  name: string;
  value: string;
  change: string;
}

export interface TopicGroup {
  /** Category id: what members follow. */
  id: string;
  group: string;
  th: string;
  topics: string[];
}
