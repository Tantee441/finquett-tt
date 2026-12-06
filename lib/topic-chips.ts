"use client";
import { useEffect, useState } from "react";
import { DEFAULT_TOPICS, load } from "@/lib/client-store";

const SHORT: Record<string, string> = { "Digital Assets & Crypto": "Crypto" };

/**
 * Filter chips for the member's own followed topics: "all" first, then one chip per topic.
 * `topics` comes from the server session (Supabase); without it (mock mode) the saved topics load in.
 */
export function useTopicChips(topics: string[] | undefined, allLabel: string) {
  const [list, setList] = useState<string[]>(topics ?? DEFAULT_TOPICS);
  useEffect(() => {
    if (topics) setList(topics);
    else setList(load<string[]>("topics", DEFAULT_TOPICS));
  }, [topics]);
  return [{ key: "all", label: allLabel }, ...list.map((t) => ({ key: t, label: SHORT[t] ?? t }))];
}
