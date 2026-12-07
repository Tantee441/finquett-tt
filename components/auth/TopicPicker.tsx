"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import type { TopicGroup } from "@/lib/api/types";
import { DEFAULT_TOPICS, load } from "@/lib/client-store";
import { CATEGORY_IDS } from "@/lib/categories";
import { useLang } from "@/components/LangProvider";

/** Members follow the 8 big categories; free plan max 3, Pro unlimited. Used by signup and /profile/topics. */
/** `fresh` starts with nothing picked (signup); otherwise the member's saved categories load in. */
export function useTopicSelection(limit: number | null, fresh = false) {
  const [sel, setSel] = useState<string[]>(fresh ? [] : DEFAULT_TOPICS);
  const [hit, setHit] = useState(false);
  useEffect(() => {
    if (fresh) return;
    // Older saves may hold sub-topic names; the server converts them, so keep only category ids here.
    const saved = load<string[]>("topics", DEFAULT_TOPICS).filter((t) => CATEGORY_IDS.includes(t));
    setSel(saved.length ? saved : DEFAULT_TOPICS);
  }, [fresh]);
  function toggle(t: string) {
    if (sel.includes(t)) {
      setSel(sel.filter((x) => x !== t));
      setHit(false);
    } else if (limit !== null && sel.length >= limit) {
      setHit(true);
    } else {
      setSel([...sel, t]);
      setHit(false);
    }
  }
  return { sel, setSel, hit, toggle };
}

export function TopicGrid({ groups, sel, toggle }: { groups: TopicGroup[]; sel: string[]; toggle: (id: string) => void }) {
  const en = useLang() === "en";
  return (
    <div className="fq-tgrid">
      {groups.map((g) => {
        const on = sel.includes(g.id);
        return (
          <button key={g.id} type="button" className="fq-tcat" aria-pressed={on} onClick={() => toggle(g.id)}>
            <span className="fq-tcat-head">
              <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                <b style={{ fontSize: 16 }}>{en ? g.group : g.th}</b>
                <span style={{ fontSize: 12, color: "#6B768C" }}>{en ? g.th : g.group}</span>
              </span>
              <span className="fq-tcat-tick" aria-hidden="true">{on && <Check size={16} strokeWidth={3} />}</span>
            </span>
            <span style={{ fontSize: 13, lineHeight: 1.6, color: "#5B6476" }}>{g.topics.join(" · ")}</span>
          </button>
        );
      })}
    </div>
  );
}
