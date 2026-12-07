"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUp, ChevronRight, Lock, Sparkles } from "lucide-react";
import { load } from "@/lib/client-store";
import { ASKS } from "@/components/app/ai/AiHome";

/** Phone "ถาม AI" home (design/source/PAI). */
export function MAiHome({ recent: initial }: { recent: { q: string; m: string; href: string }[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [recent, setRecent] = useState(initial.slice(0, 3));
  useEffect(() => {
    if (load("ai_cleared", false)) setRecent([]);
  }, []);
  const go = (t: string) => router.push(`/ai/ask?q=${encodeURIComponent(t)}`);
  return (
    <>
      <header style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, padding: "20px 20px 8px" }}>
        <h1 style={{ flex: 1, margin: 0, fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 700 }}>ถาม AI</h1>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 30, padding: "0 12px", borderRadius: 999, background: "rgba(255,255,255,.8)", border: "1px solid rgba(15,27,51,.08)", fontSize: 12, color: "#5B6476" }}>
          <Lock size={12} aria-hidden="true" />
          เห็นแค่คุณ
        </span>
      </header>
      <section style={{ position: "relative", margin: "8px 16px 0", padding: 22, borderRadius: 30, background: "linear-gradient(160deg, rgba(255,255,255,.96), rgba(255,255,255,.72))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 18px 40px rgba(35,60,120,.12)", display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ width: 48, height: 48, borderRadius: 16, background: "linear-gradient(135deg, #233C78, #3D66C8)", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sparkles size={22} fill="currentColor" aria-hidden="true" />
        </span>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 24, lineHeight: 1.3, fontWeight: 700 }}>สงสัยเรื่องไหน ถามได้เลย</h2>
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#3E4A63" }}>AI ตอบจากข่าวในแอปพร้อมแหล่งอ้างอิง อธิบายศัพท์ เทียบแหล่งข่าว หรือสรุปให้สั้นลงก็ได้</p>
      </section>
      <h2 style={{ position: "relative", margin: "22px 20px 10px", fontSize: 13, fontWeight: 700, color: "#233C78" }}>ลองถาม</h2>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, padding: "0 16px" }}>
        {ASKS.map((a) => (
          <button key={a.t} type="button" onClick={() => go(a.t)} style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 10, minHeight: 104, padding: 14, borderRadius: 22, border: "1px solid rgba(15,27,51,.06)", background: "#FFFFFF", boxShadow: "0 6px 18px rgba(35,60,120,.06)", textAlign: "left", font: "inherit", color: "#0F1B33", cursor: "pointer" }}>
            <span style={a.c}>{a.k}</span>
            <b style={{ fontSize: 14, lineHeight: 1.4, fontWeight: 600 }}>{a.t}</b>
          </button>
        ))}
      </div>
      <h2 style={{ position: "relative", margin: "22px 20px 10px", fontSize: 13, fontWeight: 700, color: "#233C78" }}>แชทล่าสุด</h2>
      <div style={{ position: "relative", margin: "0 16px", borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", overflow: "hidden" }}>
        {recent.length === 0 && <p style={{ margin: 0, padding: 16, fontSize: 14, color: "#6B768C" }}>ยังไม่มีประวัติแชท</p>}
        {recent.map((r, i) => (
          <Link key={r.q} href={r.href} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 64, padding: "0 16px", borderBottom: i < recent.length - 1 ? "1px solid rgba(15,27,51,.06)" : 0, textDecoration: "none", color: "#0F1B33" }}>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <b style={{ fontSize: 15, fontWeight: 600 }}>{r.q}</b>
              <span style={{ fontSize: 12, color: "#6B768C" }}>{r.m}</span>
            </span>
            <ChevronRight size={18} color="#8D97A8" aria-hidden="true" />
          </Link>
        ))}
      </div>
      <div style={{ position: "relative", margin: "28px 16px 0", display: "flex", flexDirection: "column", gap: 6 }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) go(q.trim());
          }}
          style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 56, padding: "0 6px 0 18px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.10)", boxShadow: "0 10px 28px rgba(35,60,120,.12)" }}
        >
          <label htmlFor="m-ai-q" className="fq-sr">ถามเรื่องข่าวการเงิน</label>
          <input id="m-ai-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ถามเรื่องข่าวการเงิน" style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: "inherit", fontSize: 16, color: "#0F1B33" }} />
          <button type="submit" aria-label="ส่ง" style={{ width: 44, height: 44, border: 0, borderRadius: 999, background: "#E87B35", color: "#0B1A38", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <ArrowUp size={20} aria-hidden="true" />
          </button>
        </form>
        <span style={{ textAlign: "center", fontSize: 12, color: "#6B768C" }}>Free ถามได้จำนวนจำกัดต่อวัน, Pro ถามได้ไม่จำกัด</span>
      </div>
    </>
  );
}
