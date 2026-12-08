"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ExternalLink, Send } from "lucide-react";
import type { NewsItem } from "@/lib/api/types";
import { mockAnswer, type AiAnswer } from "@/lib/api/ai";
import { supabaseEnabled } from "@/lib/supabase/env";

type Msg = { role: "user"; text: string } | { role: "ai"; a: AiAnswer; failed?: boolean };

const FOLLOWUPS = ["สรุปให้ง่ายกว่านี้", "อธิบายคำศัพท์", "มีข่าวก่อนหน้าไหม", "อะไรที่ยังไม่ชัด"];
const chip: React.CSSProperties = { height: 40, padding: "0 16px", borderRadius: 999, border: "1px solid rgba(35,60,120,.18)", background: "#FFFFFF", color: "#233C78", font: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer" };

function Answer({ a, compact }: { a: AiAnswer; compact?: boolean }) {
  const used = a.sources.filter((s) => a.text.some((p) => p.refs.includes(s.ref)));
  return (
    <div style={{ alignSelf: "flex-start", maxWidth: compact ? "90%" : "78%", padding: compact ? "12px 15px" : "16px 18px", borderRadius: "22px 22px 22px 6px", background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", fontSize: compact ? 15 : 16, lineHeight: compact ? 1.6 : 1.75 }}>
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
/** `compact` = phone sheet (design/source/PAskAI). */
export function Chat({ story, initialQ, onSources, sample = true, compact = false }: { story: NewsItem | null; initialQ?: string; onSources?: (refs: number[]) => void; sample?: boolean; compact?: boolean }) {
  const inId = useId();
  const live = supabaseEnabled();
  const seed = initialQ || (story && sample && !live ? "ข่าวนี้กระทบดอกเบี้ยบ้านในไทยไหม" : "");
  const [msgs, setMsgs] = useState<Msg[]>(() => (seed && !live ? [{ role: "user", text: seed }, { role: "ai", a: mockAnswer(seed, story) }] : []));
  const [q, setQ] = useState("");
  const [typing, setTyping] = useState(false);
  // Saved conversation: ?thread=<id> reopens one from the history; new answers keep adding to it.
  const thread = useRef<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("thread");
    if (!live || !id) return;
    void fetch(`/api/ai/thread?id=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((d: { ok: boolean; id?: string; msgs?: Msg[] }) => {
        if (d.ok && d.msgs) {
          thread.current = d.id ?? null;
          setMsgs(d.msgs);
        }
      })
      .catch(() => {});
  }, [live]);
  const [quota, setQuota] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  useEffect(() => {
    if (live && initialQ && !asked.current) {
      asked.current = true;
      void ask(initialQ);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, initialQ]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const refs = msgs.flatMap((m) => (m.role === "ai" ? m.a.text.flatMap((p) => p.refs) : []));
    onSources?.([...new Set(refs)]);
  }, [msgs, typing, onSources]);

  async function ask(text: string) {
    const t = text.trim();
    if (!t || typing) return;
    const history = msgs.filter((m) => !(m.role === "ai" && m.failed)).map((m) => (m.role === "user" ? { role: "user", text: m.text } : { role: "ai", text: m.a.text.map((p) => p.t).join(" ") }));
    setMsgs((m) => [...m, { role: "user", text: t }]);
    setQ("");
    setTyping(true);
    try {
      const res = await fetch("/api/ai/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: t, newsId: story?.id ?? null, history, threadId: thread.current }) });
      const data = (await res.json()) as { ok: boolean; mock?: boolean; answer?: AiAnswer; error?: string; remaining?: number | null; threadId?: string | null };
      if (data.threadId) thread.current = data.threadId;
      if (data.mock) {
        await new Promise((r) => setTimeout(r, 600));
        setMsgs((m) => [...m, { role: "ai", a: mockAnswer(t, story) }]);
      } else if (data.ok && data.answer) {
        setMsgs((m) => [...m, { role: "ai", a: data.answer! }]);
        if (data.remaining != null) setQuota(`วันนี้ถามได้อีก ${data.remaining} ครั้ง`);
      } else {
        setMsgs((m) => [...m, { role: "ai", failed: true, a: { text: [{ t: data.error || "ตอบไม่ได้ในตอนนี้", refs: [] }], sources: [] } }]);
        if (res.status === 429) setQuota("วันนี้ถามครบแล้ว");
      }
    } catch {
      setMsgs((m) => [...m, { role: "ai", failed: true, a: { text: [{ t: "เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง", refs: [] }], sources: [] } }]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <section aria-label="บทสนทนา" style={compact ? { display: "flex", flexDirection: "column", gap: 12, flex: 1 } : { display: "flex", flexDirection: "column", gap: 16, minHeight: 620, padding: 24, borderRadius: 28, background: "rgba(255,255,255,.55)", border: "1px solid rgba(15,27,51,.05)" }}>
      
      <div role="log" aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: compact ? 10 : 16 }}>
        {msgs.length === 0 && <p style={{ margin: 0, textAlign: "center", color: "#6B768C" }}>พิมพ์คำถามด้านล่าง AI จะตอบจากข่าวในแอปพร้อมแหล่งอ้างอิง</p>}
        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} style={{ alignSelf: "flex-end", maxWidth: compact ? "85%" : "70%", padding: compact ? "11px 15px" : "14px 18px", borderRadius: "22px 22px 6px 22px", background: "#233C78", color: "#FFFFFF", fontSize: compact ? 15 : 16, lineHeight: compact ? 1.55 : 1.6 }}>
              {m.text}
            </div>
          ) : (
            <Answer key={i} a={m.a} compact={compact} />
          ),
        )}
        {typing && (
          <div style={{ alignSelf: "flex-start", padding: "14px 18px", borderRadius: "22px 22px 22px 6px", background: "#FFFFFF", color: "#6B768C", fontSize: 14 }}>AI กำลังอ่านข่าวและเรียบเรียงคำตอบ…</div>
        )}
        <div ref={end} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
        {FOLLOWUPS.map((f) => (
          <button key={f} type="button" style={compact ? { ...chip, height: 38, padding: "0 14px", border: "1px solid rgba(15,27,51,.10)", color: "#0F1B33", fontWeight: 400 } : chip} onClick={() => void ask(f)}>
            {f}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(q);
        }}
        style={compact ? { display: "flex", alignItems: "center", gap: 8, minHeight: 56, padding: "0 6px 0 18px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.10)", boxShadow: "0 10px 28px rgba(35,60,120,.12)" } : { display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 8px 18px", borderRadius: 20, background: "#FFFFFF", border: "1.5px solid rgba(35,60,120,.16)" }}
      >
        <label htmlFor={inId} className="fq-sr">พิมพ์คำถาม</label>
        <input id={inId} value={q} onChange={(e) => setQ(e.target.value)} placeholder="พิมพ์คำถาม" style={{ flex: 1, height: 44, border: 0, outline: "none", font: "inherit", fontSize: 16, background: "transparent" }} />
        <button type="submit" aria-label="ส่ง" style={{ width: 44, height: 44, borderRadius: compact ? 999 : 14, border: 0, background: compact ? "#E87B35" : "#233C78", color: compact ? "#0B1A38" : "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      <span style={{ fontSize: 12, color: compact ? "#5B6476" : "#8D97A8", textAlign: compact ? "left" : "center" }}>{quota ?? "Free ถามได้จำนวนจำกัดต่อวัน, Pro ถามได้ไม่จำกัด"}</span>
    </section>
  );
}
