"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import type { NewsItem } from "@/lib/api/types";
import { load, save } from "@/lib/client-store";

const ic = (bg: string, fg: string): React.CSSProperties => ({ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", height: 24, padding: "0 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, background: bg, color: fg });
export const ASKS = [
  { k: "สรุป", t: "สรุปข่าววันนี้ใน 3 ข้อ", c: ic("rgba(35,60,120,.08)", "#233C78") },
  { k: "อธิบาย", t: "MLR กับ MRR ต่างกันยังไง", c: ic("rgba(232,123,53,.14)", "#B4561A") },
  { k: "เทียบ", t: "ข่าว Fed แต่ละสำนักรายงานต่างกันไหม", c: ic("rgba(21,128,61,.10)", "#15803D") },
  { k: "ผลกระทบ", t: "ดอกเบี้ยลดกระทบเงินฝากยังไง", c: ic("rgba(35,60,120,.08)", "#233C78") },
];
export const RECENT = [
  { q: "ข่าวนี้กระทบดอกเบี้ยบ้านไหม", m: "จากข่าว Fed, วันนี้ 17:05", href: "/story/fed-minutes-nov/ask" },
  { q: "Stablecoin คืออะไร", m: "จากข่าวกรอบกำกับ Stablecoin, เมื่อวาน", href: "/story/stablecoin-thb/ask?q=Stablecoin%20คืออะไร" },
  { q: "สรุปข่าวหุ้นกู้ให้หน่อย", m: "3 ธ.ค.", href: "/ai/ask?q=สรุปข่าวหุ้นกู้ให้หน่อย" },
  { q: "ทำไมดอลลาร์แข็งค่า", m: "2 ธ.ค.", href: "/ai/ask?q=ทำไมดอลลาร์แข็งค่า" },
];
const card: React.CSSProperties = { background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" };

export function AiHome({ fromNews, slot, recent: initial }: { fromNews: NewsItem[]; slot: string; recent: { q: string; m: string; href: string }[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState(initial);
  useEffect(() => {
    if (load("ai_cleared", false)) setRecent([]);
  }, []);
  const go = (t: string) => router.push(`/ai/ask?q=${encodeURIComponent(t)}`);

  return (
    <div className="fq-cols">
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) go(q.trim());
          }}
          style={{ display: "flex", flexDirection: "column", gap: 12, padding: 18, borderRadius: 28, background: "#FFFFFF", border: "1.5px solid rgba(35,60,120,.16)", boxShadow: "0 16px 40px rgba(35,60,120,.10)" }}
        >
          <label className="fq-sr" htmlFor="ai-q">คำถาม</label>
          <textarea
            id="ai-q"
            rows={3}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && q.trim()) {
                e.preventDefault();
                go(q.trim());
              }
            }}
            placeholder="ถามเรื่องข่าวการเงิน เช่น ข่าว Fed วันนี้กระทบเงินบาทไหม"
            style={{ border: 0, resize: "none", font: "inherit", fontSize: 17, lineHeight: 1.6, color: "#0F1B33", outline: "none", background: "transparent" }}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ flex: 1, fontSize: 13, color: "#6B768C" }}>Free ถามได้จำนวนจำกัดต่อวัน, Pro ถามได้ไม่จำกัด</span>
            <button type="submit" className="fa-btn primary" style={{ height: 46, padding: "0 20px" }}>
              <Send size={18} aria-hidden="true" />
              ส่งคำถาม
            </button>
          </div>
        </form>
        <section>
          <h2 style={{ margin: "0 0 12px", fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 700 }}>ลองถาม</h2>
          <div className="fq-grid2">
            {ASKS.map((a) => (
              <button key={a.t} type="button" onClick={() => go(a.t)} className="fq-card-link" style={{ ...card, display: "flex", flexDirection: "column", gap: 10, padding: 16, borderRadius: 20, color: "#0F1B33", font: "inherit", textAlign: "left", cursor: "pointer" }}>
                <span style={a.c}>{a.k}</span>
                <b style={{ fontSize: 15, lineHeight: 1.5 }}>{a.t}</b>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 style={{ margin: "0 0 12px", fontFamily: "var(--font-display)", fontSize: 19, fontWeight: 700 }}>ถามต่อจากข่าวรอบ {slot}</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {fromNews.map((n) => (
              <div key={n.id} style={{ ...card, display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 20 }}>
                <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 12, color: "#6B768C" }}>{n.category}</span>
                  <b style={{ fontSize: 15, lineHeight: 1.45 }}>{n.title}</b>
                </span>
                <Link href={`/story/${n.id}/ask`} style={{ flex: "none", display: "flex", alignItems: "center", gap: 6, height: 40, padding: "0 14px", borderRadius: 12, background: "rgba(35,60,120,.08)", color: "#233C78", fontSize: 14, fontWeight: 700, textDecoration: "none" }}>
                  <Sparkles size={15} aria-hidden="true" />
                  ถามเรื่องนี้
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>
      <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <section style={{ ...card, padding: 18, borderRadius: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>แชทล่าสุด</h2>
            {recent.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("ลบประวัติแชททั้งหมด?")) {
                    setRecent([]);
                    save("ai_cleared", true);
                  }
                }}
                style={{ border: 0, background: "transparent", color: "#5B6476", font: "inherit", fontSize: 13, cursor: "pointer" }}
              >
                ลบทั้งหมด
              </button>
            )}
          </div>
          {recent.length === 0 && <p style={{ margin: "8px 0 0", fontSize: 14, color: "#6B768C" }}>ยังไม่มีประวัติแชท</p>}
          {recent.map((r) => (
            <Link key={r.q} href={r.href} style={{ display: "flex", flexDirection: "column", gap: 2, padding: "12px 0", borderTop: "1px solid rgba(15,27,51,.06)", textDecoration: "none", color: "#0F1B33" }}>
              <b style={{ fontSize: 14 }}>{r.q}</b>
              <span style={{ fontSize: 12, color: "#6B768C" }}>{r.m}</span>
            </Link>
          ))}
        </section>
        <section style={{ padding: 18, borderRadius: 24, background: "rgba(35,60,120,.06)" }}>
          <b style={{ display: "block", marginBottom: 6, fontSize: 15 }}>AI ตอบจากข่าวเท่านั้น</b>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: "#4A5468" }}>ทุกคำตอบอ้างอิงข่าวในแอป กดเลขอ้างอิงเพื่อเปิดต้นฉบับ คำตอบอาจคลาดเคลื่อนและไม่ใช่คำแนะนำการลงทุน</p>
        </section>
      </aside>
    </div>
  );
}
