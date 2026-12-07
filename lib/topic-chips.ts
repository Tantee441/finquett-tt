"use client";
import { useEffect, useState } from "react";
import { DEFAULT_TOPICS, load } from "@/lib/client-store";
import { CATEGORY_IDS, categoryLabel } from "@/lib/categories";
import { useLang } from "@/components/LangProvider";

/**
 * Filter chips for the member's followed categories: "all" first, then one chip per category id.
 * `topics` comes from the server session (Supabase); without it (mock mode) the saved choice loads in.
 * Stories match a chip by NewsItem.group (their category id).
 */
export function useTopicChips(topics: string[] | undefined, allLabel: string) {
  const lang = useLang();
  const [list, setList] = useState<string[]>(topics ?? DEFAULT_TOPICS);
  useEffect(() => {
    if (topics) setList(topics);
    else setList(load<string[]>("topics", DEFAULT_TOPICS));
  }, [topics]);
  const ids = list.filter((t) => CATEGORY_IDS.includes(t));
  return [{ key: "all", label: allLabel }, ...ids.map((t) => ({ key: t, label: categoryLabel(t, lang, true) }))];
}
