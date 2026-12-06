// Pure helpers for the automatic news pipeline. Safe to import from client views.
import { nextSlotIso } from "./format";
import type { AdminNewsItem, NewsCategory, NewsSource } from "./types";

export function categoryOf(categories: NewsCategory[], id: string) {
  return categories.find((c) => c.id === id);
}

export function sourceOf(sources: NewsSource[], id: string) {
  return sources.find((s) => s.id === id);
}

/** Review is off unless the category or the source opts in. */
export function requiresReview(categories: NewsCategory[], sources: NewsSource[], item: { categoryId: string; sourceId: string }) {
  return Boolean(categoryOf(categories, item.categoryId)?.requireReview || sourceOf(sources, item.sourceId)?.requireReview);
}

export function placeOnNextSlot(item: AdminNewsItem, categories: NewsCategory[], fromMs: number, auto: boolean): AdminNewsItem {
  const slots = categoryOf(categories, item.categoryId)?.slots ?? [];
  return {
    ...item,
    status: "scheduled",
    scheduledFor: nextSlotIso(slots.length ? slots : ["18:00"], fromMs),
    autoScheduled: auto,
    summaryError: null,
  };
}

/** Run (or re-run) the summary step, then either hold for review or fill the next slot. */
export function applySummary(item: AdminNewsItem, categories: NewsCategory[], sources: NewsSource[], fromMs: number): AdminNewsItem {
  const drafted: AdminNewsItem = {
    ...item,
    headline: item.headline || item.originalTitle,
    summary: item.draftSummary || item.summary,
    keyPoints: item.draftPoints.length ? item.draftPoints : item.keyPoints,
    summarizedAt: new Date(fromMs).toISOString(),
    model: item.model ?? "gpt-4.1-mini",
    summaryError: null,
    status: "summarized",
  };
  if (requiresReview(categories, sources, drafted)) {
    return { ...drafted, status: "needs_review", scheduledFor: null, autoScheduled: false };
  }
  return placeOnNextSlot(drafted, categories, fromMs, true);
}

export function hideItem(item: AdminNewsItem): AdminNewsItem {
  return { ...item, status: "hidden", pinned: false };
}
