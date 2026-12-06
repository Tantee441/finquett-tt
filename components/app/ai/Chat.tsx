"use client";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Send } from "lucide-react";
import type { NewsItem } from "@/lib/api/types";
import { mockAnswer, type AiAnswer } from "@/lib/api/ai";

type Msg = { role: "user"; text: string } | { role: "ai"; a: AiAnswer };

const FOLLOWUPS = ["สรุปให้ง่ายกว่านี้", "อธิบายคำศัพท์", "มีข่าวก่อนหน้าไหม", "อะไรที่ยังไม่ชัด"];
const chip: React.CSSProperties = { height: 40, padding: "0 16px", borderRadius: 999, border: "1px solid rgba(35,60,120,.18)", background: "#FFFFFF", color: "#233C78", font: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer" };

function Answer({ a }: { a: AiAnswer }) {
  const used = a.sources.filter((s) => a.text.some((p) => p.refs.includes(s.ref)));
  return (
    <div style={{ alignSelf: "flex-start", maxWidth: "78%", padding: "16px 18px", borderRadius: "22px 22px 22px 6px", background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", fontSize: 16, lineHeight: 1.75 }}>
      <p style={{ margin: "0 0 10px" }}>
        {a.text.map((p, i) => (
          <span key={i}>
            {p.t}
            {p.refs.length > 0 && (
              <>
                {" "}
                <sup style={{ color: "#233C78", fontWeight: 700 }}>{p.refs.map((r) => `[${r}]`).join("")}</sup>
              </>
            )}{" "}
          </span>
        ))}
      </p>
      {a.note && (
        <p style={{ margin: "0 0 12px", padding: "12px 14px", borderRadius: 14, background: "rgba(232,123,53,.08)", fontSize: 15 }}>
          <b style={{ color: "#B4561A" }}>การตีความ:</b> {a.note}
        </p>
      )}
      {used.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {used.map((s) => (
            <a key={s.ref} href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 12px", borderRadius: 999, background: "#F3F6FB", color: "#233C78", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
              [{s.ref}] {s.name} <ExternalLink size={12} aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

/** Private chat about a story (or general). Seeds with ?q= or the design's sample exchange. */
export function Chat({ story, initialQ, onSources, sample = true }: { story: NewsItem | null; initialQ?: string; onSources?: (refs: number[]) => void; sample?: boolean }) {
  const seed = initialQ || (story && sample ? "ข่าวนี้กระทบดอกเบี้ยบ้านในไทยไหม" : "");
  const [msgs, setMsgs] = useState<Msg[]>(() => (seed ? [{ role: "user", text: seed }, { role: "ai", a: mockAnswer(seed, story) }] : []));
  const [q, setQ] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const refs = msgs.flatMap((m) => (m.role === "ai" ? m.a.text.flatMap((p) => p.refs) : []));
    onSources?.([...new Set(refs)]);
  }, [msgs, typing, onSources]);

  function ask(text: string) {
    const t = text.trim();
    if (!t || typing) return;
    setMsgs((m) => [...m, { role: "user", text: t }]);
    setQ("");
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { role: "ai", a: mockAnswer(t, story) }]);
      setTyping(false);
    }, 700);
  }

  return (
    <section aria-label="บทสนทนา" style={{ display: "flex", flexDirection: "column", gap: 16, minHeight: 620, padding: 24, borderRadius: 28, background: "rgba(255,255,255,.55)", border: "1px solid rgba(15,27,51,.05)" }}>
      <span style={{ alignSelf: "center", fontSize: 12, color: "#8D97A8" }}>วันนี้ 17:05</span>
      <div role="log" aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {msgs.length === 0 && <p style={{ margin: 0, textAlign: "center", color: "#6B768C" }}>พิมพ์คำถามด้านล่าง AI จะตอบจากข่าวในแอปพร้อมแหล่งอ้างอิง</p>}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} style={{ alignSelf: "flex-end", maxWidth: "70%", padding: "14px 18px", borderRadius: "22px 22px 6px 22px", background: "#233C78", color: "#FFFFFF", fontSize: 16, lineHeight: 1.6 }}>
              {m.text}
            </div>
          ) : (
            <Answer key={i} a={m.a} />
          ),
        )}
        {typing && (
          <div style={{ alignSelf: "flex-start", padding: "14px 18px", borderRadius: "22px 22px 22px 6px", background: "#FFFFFF", color: "#6B768C", fontSize: 14 }}>AI กำลังอ่านข่าวและเรียบเรียงคำตอบ…</div>
        )}
        <div ref={end} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
        {FOLLOWUPS.map((f) => (
          <button key={f} type="button" style={chip} onClick={() => ask(f)}>
            {f}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(q);
        }}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 8px 18px", borderRadius: 20, background: "#FFFFFF", border: "1.5px solid rgba(35,60,120,.16)" }}
      >
        <label htmlFor="ask-in" className="fq-sr">พิมพ์คำถาม</label>
        <input id="ask-in" value={q} onChange={(e) => setQ(e.target.value)} placeholder="พิมพ์คำถาม" style={{ flex: 1, height: 44, border: 0, outline: "none", font: "inherit", fontSize: 16, background: "transparent" }} />
        <button type="submit" aria-label="ส่ง" style={{ width: 44, height: 44, borderRadius: 14, border: 0, background: "#233C78", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      <span style={{ fontSize: 12, color: "#8D97A8", textAlign: "center" }}>Free ถามได้วันละ [N] ครั้ง (รอกำหนด), Pro มากกว่า</span>
    </section>
  );
}
