"use client";
import { useState, type KeyboardEvent } from "react";
import { contentFor, importanceLevel } from "@/lib/content";
import { useLang } from "@/components/LangProvider";
import { makeT } from "@/lib/i18n";

const IMP_COLORS = { 1: ["#6B768C", "rgba(15,27,51,.06)"], 2: ["#233C78", "rgba(35,60,120,.09)"], 3: ["#B4561A", "rgba(232,123,53,.15)"] } as const;

function ImportanceBadge({ label }: { label: string }) {
  const level = importanceLevel(label);
  const [fg, bg] = IMP_COLORS[level];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, height: 28, padding: "0 12px", borderRadius: 999, fontSize: 13, fontWeight: 700, color: fg, background: bg }}>
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: 1.5, height: 10 }}>
        {[4, 7, 10].map((h, i) => (
          <span key={h} style={{ width: 3, height: h, borderRadius: 2, background: i + 1 <= level ? fg : "rgba(15,27,51,.15)" }} />
        ))}
      </span>
      {label}
    </span>
  );
}

/** Roving-focus arrow keys for a tablist. */
export function tabKeys(e: KeyboardEvent, i: number, n: number, pick: (i: number) => void) {
  const map: Record<string, number> = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 };
  if (!(e.key in map)) return;
  e.preventDefault();
  const next = map[e.key];
  pick(next);
  const list = (e.currentTarget as HTMLElement).parentElement;
  (list?.querySelectorAll<HTMLElement>('[role="tab"]')[next])?.focus();
}

export function SummaryShowcase() {
  const lang = useLang();
  const t = makeT(lang);
  const samples = contentFor(lang).showcase;
  const [tab, setTab] = useState(0);
  const s = samples[tab];

  return (
    <section id="showcase" className="lp-sec" style={{ background: "linear-gradient(180deg, #FFFFFF, #F3F6FB)" }}>
      <div className="lp-in">
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#B4561A" }}>{t("ลองดูตัวอย่างสรุปจริง", "See a real summary")}</span>
          <h2 className="lp-h2" style={{ marginTop: 8 }}>
            {t("สรุปที่ตรวจสอบได้ทุกบรรทัด", "Summaries you can check line by line")}
          </h2>
          <p className="lp-lead" style={{ margin: "0 auto" }}>
            {t("เลือกหัวข้อด้านล่าง ดูว่าข่าวที่สรุปแล้วหน้าตาเป็นแบบไหน ทุกย่อหน้ามีเลขอ้างอิงไปยังต้นฉบับ", "Pick a topic below to see what a summary looks like. Every paragraph has a reference to its original.")}
          </p>
        </div>

        <div role="tablist" aria-label={t("ตัวอย่างตามหัวข้อ", "Examples by topic")} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginBottom: 24 }}>
          {samples.map((x, i) => (
            <button
              key={x.tab}
              type="button"
              role="tab"
              id={`sc-tab-${i}`}
              aria-controls="sc-panel"
              aria-selected={tab === i}
              tabIndex={tab === i ? 0 : -1}
              className="lp-tab"
              onClick={() => setTab(i)}
              onKeyDown={(e) => tabKeys(e, i, samples.length, setTab)}
            >
              {x.tab}
            </button>
          ))}
        </div>

        <div className="lp-showcase" id="sc-panel" role="tabpanel" aria-labelledby={`sc-tab-${tab}`}>
          <article key={tab} className="lp-card lp-swap" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", fontSize: 13, fontWeight: 700, lineHeight: "28px" }}>{s.category}</span>
              <ImportanceBadge label={s.importance} />
              <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: "#F3F6FB", color: "#5B6476", fontSize: 13, lineHeight: "28px" }}>{t("ข่าวรอบ", "Round")} {s.round}</span>
            </div>
            <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 26, lineHeight: 1.35, fontWeight: 700 }}>{s.title}</h3>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.8 }}>
              {s.p1} <sup style={{ color: "#233C78", fontWeight: 700 }}>[1]</sup> {s.p2} <sup style={{ color: "#233C78", fontWeight: 700 }}>[2]</sup>
            </p>
            <div style={{ padding: "14px 16px", borderRadius: 18, background: "rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 6 }}>
              <b style={{ fontSize: 14, color: "#233C78" }}>{t("ประเด็นหลัก", "Key points")}</b>
              {s.keyPoints.map((k) => (
                <span key={k} style={{ display: "flex", gap: 10, fontSize: 15, lineHeight: 1.6 }}>
                  <span aria-hidden="true" style={{ flex: "none", width: 6, height: 6, marginTop: 9, borderRadius: 9, background: "#E87B35" }} />
                  {k}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {s.sources.map((r) => (
                <span key={r} style={{ padding: "7px 12px", borderRadius: 12, background: "#F3F6FB", fontSize: 13 }}>
                  {r}
                </span>
              ))}
            </div>
          </article>

          <aside key={`a${tab}`} className="lp-swap" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="lp-card" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 10 }}>
              <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(232,123,53,.14)", color: "#B4561A", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                AI
              </span>
              <b style={{ fontSize: 17 }}>{t("ถาม AI ต่อได้ทันที", "Ask AI right away")}</b>
              {s.askAI.map((q) => (
                <span key={q} style={{ padding: "10px 14px", borderRadius: 14, background: "#F3F6FB", fontSize: 14, lineHeight: 1.5 }}>
                  {q}
                </span>
              ))}
            </div>
            <div className="lp-card" style={{ padding: 22, display: "flex", flexDirection: "column", gap: 6 }}>
              <b style={{ fontSize: 17 }}>{t("อ่านใช้เวลา", "Reading time")}</b>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 36, fontWeight: 700, color: "#233C78" }}>{s.readTime}</span>
              <span style={{ fontSize: 14, color: "#5B6476" }}>{t(`สรุปจาก ${s.sourceCount} แหล่งข่าว`, `From ${s.sourceCount} sources`)}</span>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
