"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { setAskDraft } from "@/lib/ask-draft";

/** Right-column "ถาม AI เกี่ยวกับข่าวนี้" box. The question travels in memory, not the URL. */
export function AskBox({ id, asks }: { id: string; asks: string[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const open = (text: string) => {
    setAskDraft(text);
    router.push(`/story/${id}/ask`);
  };
  return (
    <section aria-label="ถาม AI เกี่ยวกับข่าวนี้" style={{ padding: 18, borderRadius: 26, background: "linear-gradient(160deg, rgba(255,255,255,.98), rgba(255,255,255,.78))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 16px 36px rgba(35,60,120,.10)", display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 36, height: 36, borderRadius: 12, background: "rgba(232,123,53,.14)", color: "#B4561A", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sparkles size={18} fill="currentColor" aria-hidden="true" />
        </span>
        <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
          <b style={{ fontSize: 16 }}>ถาม AI เกี่ยวกับข่าวนี้</b>
          <span style={{ fontSize: 12, color: "#6B768C" }}>ไม่เก็บประวัติแชทนี้</span>
        </span>
      </span>
      {asks.map((a) => (
        <button key={a} type="button" onClick={() => open(a)} className="fq-card-link" style={{ padding: "12px 14px", borderRadius: 16, background: "#F3F6FB", border: 0, font: "inherit", fontSize: 14, lineHeight: 1.5, color: "#0F1B33", textAlign: "left", cursor: "pointer" }}>
          {a}
        </button>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) open(q.trim());
        }}
        style={{ display: "flex", alignItems: "center", gap: 8, height: 48, padding: "0 6px 0 16px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.10)" }}
      >
        <label htmlFor="askbox" className="fq-sr">พิมพ์คำถาม</label>
        <input id="askbox" type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="พิมพ์คำถามของคุณ" style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: "inherit", fontSize: 15 }} />
        <button type="submit" aria-label="ส่งคำถาม" style={{ width: 38, height: 38, border: 0, borderRadius: 999, background: "#233C78", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
