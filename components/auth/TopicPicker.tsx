"use client";
import { useEffect, useState } from "react";
import type { TopicGroup } from "@/lib/api/types";
import { DEFAULT_TOPICS, load } from "@/lib/client-store";
import { useLang } from "@/components/LangProvider";

/** 46 topics in 8 groups; free plan max 3 (HANDOFF §6). Used by signup and /profile/topics. */
/** `fresh` starts with nothing picked (signup); otherwise the member's saved topics load in. */
export function useTopicSelection(limit: number | null, fresh = false) {
  const [sel, setSel] = useState<string[]>(fresh ? [] : DEFAULT_TOPICS);
  const [hit, setHit] = useState(false);
  useEffect(() => {
    if (fresh) return;
    const saved = load<string[]>("topics", DEFAULT_TOPICS);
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

export function TopicGrid({ groups, sel, toggle }: { groups: TopicGroup[]; sel: string[]; toggle: (t: string) => void }) {
  const en = useLang() === "en";
  return (
    <div className="fq-tgrid">
      {groups.map((g) => (
        <section key={g.group} className="fq-tgroup" aria-label={en ? g.group : g.th}>
          <h2 style={{ margin: "0 0 2px", fontSize: 16, fontWeight: 700 }}>{en ? g.group : g.th}</h2>
          <p style={{ margin: "0 0 12px", fontSize: 12, color: "#6B768C" }}>{en ? g.th : g.group}</p>
          <div className="fq-chips">
            {g.topics.map((t) => (
              <button key={t} type="button" className="fq-topic" aria-pressed={sel.includes(t)} onClick={() => toggle(t)}>
                {t}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
