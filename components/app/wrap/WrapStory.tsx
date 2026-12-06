"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Period, WrapData } from "@/lib/wraps";

const THEMES = [
  { bg: "linear-gradient(160deg,#3459B0 0%,#233C78 45%,#0B1A38 100%)", fg: "#FFFFFF", a: "#E87B35", b: "rgba(255,255,255,.18)" },
  { bg: "linear-gradient(170deg,#0F2350 0%,#0B1A38 100%)", fg: "#FFFFFF", a: "rgba(61,102,200,.55)", b: "rgba(232,123,53,.35)" },
  { bg: "linear-gradient(160deg,#F6A86F 0%,#E87B35 55%,#C9621F 100%)", fg: "#0B1A38", a: "#233C78", b: "rgba(255,255,255,.35)" },
  { bg: "linear-gradient(170deg,#FFFFFF 0%,#E8EEF9 100%)", fg: "#0F1B33", a: "rgba(61,102,200,.28)", b: "rgba(232,123,53,.30)" },
  { bg: "linear-gradient(160deg,#233C78 0%,#0B1A38 100%)", fg: "#FFFFFF", a: "#E87B35", b: "rgba(255,255,255,.18)" },
];
const PAGES = ["ภาพรวม", "เรื่องใหญ่ที่สุด", "ตลาด", "สิ่งที่คุณสนใจ", "เรื่องที่ต้องจับตา"];
const BAR = { "Central Banking": "#233C78", "Stock Market": "#E87B35" } as Record<string, string>;
const glass: React.CSSProperties = { background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.16)" };

function Card({ d, i, setI, back, period }: { d: WrapData; i: number; setI: (n: number) => void; back: string; period: Period }) {
  const t = THEMES[i];
  const light = t.fg !== "#FFFFFF";
  const c = d.story;
  const [shared, setShared] = useState(false);
  const nav = (on: boolean): React.CSSProperties => ({ width: 48, height: 48, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", cursor: on ? "pointer" : "default", color: "inherit", border: `1px solid ${light ? "rgba(15,27,51,.15)" : "rgba(255,255,255,.3)"}`, background: "transparent", opacity: on ? 1 : 0.3 });

  async function share() {
    const url = `${window.location.origin}/wrap/${period}`;
    try {
      if (navigator.share) await navigator.share({ title: c.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
      }
    } catch {
      /* cancelled */
    }
  }

  return (
    <div className="fq-story-card-in" style={{ position: "relative", width: 390, height: 844, maxHeight: "calc(100vh - 56px)", overflow: "hidden", background: t.bg, color: t.fg }}>
      <span aria-hidden="true" style={{ position: "absolute", top: -90, right: -80, width: 260, height: 260, borderRadius: 999, background: t.a }} />
      <span aria-hidden="true" style={{ position: "absolute", bottom: -120, left: -90, width: 280, height: 280, borderRadius: 999, border: `2px solid ${t.b}` }} />
      <div style={{ position: "relative", display: "flex", gap: 4, padding: "14px 16px 0" }}>
        {PAGES.map((p, j) => (
          <button key={p} type="button" aria-label={`หน้า ${j + 1}: ${p}`} aria-current={j === i ? "step" : undefined} onClick={() => setI(j)} style={{ flex: 1, height: 16, padding: "6px 0", border: 0, background: "transparent", cursor: "pointer" }}>
            <span style={{ display: "block", height: 4, borderRadius: 9, background: j <= i ? (light ? "#233C78" : "#FFFFFF") : light ? "rgba(15,27,51,.15)" : "rgba(255,255,255,.3)" }} />
          </button>
        ))}
      </div>
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, padding: "8px 12px 0 20px" }}>
        <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
          <b style={{ fontSize: 14 }}>{d.kind}</b>
          <span style={{ fontSize: 12, opacity: 0.75 }}>{d.range}</span>
        </span>
        <Link href={back} aria-label="ปิด" style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", color: "inherit" }}>
          <X size={22} aria-hidden="true" />
        </Link>
      </div>
      <div style={{ position: "relative", padding: "28px 24px 0" }} aria-live="polite">
        {i === 0 && (
          <>
            <p style={{ margin: "40px 0 10px", fontSize: 15, opacity: 0.8 }}>{c.kicker}</p>
            <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 44, lineHeight: 1.15, fontWeight: 700 }}>{c.title}</h1>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 48 }}>
              <b style={{ fontFamily: "var(--font-display)", fontSize: 84, lineHeight: 1, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{c.big}</b>
              <span style={{ fontSize: 15, opacity: 0.8 }}>ข่าวในหัวข้อของคุณ</span>
            </div>
            <p style={{ margin: "14px 0 0", fontSize: 17, lineHeight: 1.6, maxWidth: 300 }}>{c.line}</p>
          </>
        )}
        {i === 1 && (
          <>
            <p style={{ margin: "0 0 8px", fontSize: 15, opacity: 0.8 }}>เรื่องใหญ่ที่สุด</p>
            <h1 style={{ margin: "0 0 24px", fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.2, fontWeight: 700 }}>{c.topTitle}</h1>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {c.tops.map((x) => (
                <Link key={x.n} href={x.id ? `/story/${x.id}` : "/news"} style={{ ...glass, display: "flex", gap: 14, alignItems: "flex-start", padding: 16, borderRadius: 22, color: "inherit", textDecoration: "none" }}>
                  <b style={{ flex: "none", fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1, color: "#E87B35" }}>{x.n}</b>
                  <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <b style={{ fontSize: 16, lineHeight: 1.45, fontWeight: 600 }}>{x.t}</b>
                    <span style={{ fontSize: 13, opacity: 0.75 }}>{x.m}</span>
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
        {i === 2 && (
          <>
            <p style={{ margin: "0 0 8px", fontSize: 15, opacity: 0.8 }}>ตลาด{d.unit}นี้</p>
            <h1 style={{ margin: "0 0 24px", fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.2, fontWeight: 700 }}>{c.mkTitle}</h1>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
              {d.mk.map((m) => (
                <div key={m.n} style={{ padding: 16, borderRadius: 22, background: "#FFFFFF", color: "#0F1B33", display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ fontSize: 13, color: "#5B6476" }}>{m.n}</span>
                  <b style={{ fontFamily: "var(--font-display)", fontSize: 28, lineHeight: 1, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: m.c.startsWith("+") ? "#1E7A4C" : "#B4321F" }}>{m.c}</b>
                  <span style={{ fontSize: 12, color: "#6B768C" }}>{m.v}</span>
                </div>
              ))}
            </div>
            <p style={{ margin: "12px 0 0", fontSize: 12, opacity: 0.7 }}>ตัวเลขตัวอย่าง</p>
          </>
        )}
        {i === 3 && (
          <>
            <p style={{ margin: "0 0 8px", fontSize: 15, opacity: 0.8 }}>{d.unit}นี้คุณสนใจ</p>
            <h1 style={{ margin: "0 0 6px", fontFamily: "var(--font-display)", fontSize: 40, lineHeight: 1.15, fontWeight: 700 }}>สายดอกเบี้ย</h1>
            <p style={{ margin: "0 0 28px", fontSize: 16, lineHeight: 1.6, opacity: 0.85 }}>{c.meLine}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {c.topics.map(([n, v]) => (
                <div key={n} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <span style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600 }}>
                    {n}
                    <span>{v}%</span>
                  </span>
                  <span style={{ height: 12, borderRadius: 9, background: "rgba(15,27,51,.10)", overflow: "hidden" }}>
                    <span style={{ display: "block", height: "100%", width: `${v}%`, borderRadius: 9, background: BAR[n] ?? "#8FB0F0" }} />
                  </span>
                </div>
              ))}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginTop: 26 }}>
              {[
                [c.read, "ข่าวที่คุณอ่าน"],
                [c.asks, "คำถามที่ถาม AI"],
              ].map(([v, k]) => (
                <div key={k} style={{ padding: 16, borderRadius: 22, background: "rgba(255,255,255,.7)" }}>
                  <b style={{ display: "block", fontFamily: "var(--font-display)", fontSize: 32, lineHeight: 1.1 }}>{v}</b>
                  <span style={{ fontSize: 13, color: "#5B6476" }}>{k}</span>
                </div>
              ))}
            </div>
          </>
        )}
        {i === 4 && (
          <>
            <p style={{ margin: "0 0 8px", fontSize: 15, opacity: 0.8 }}>{c.nextKicker}</p>
            <h1 style={{ margin: "0 0 24px", fontFamily: "var(--font-display)", fontSize: 34, lineHeight: 1.2, fontWeight: 700 }}>เรื่องที่ต้องจับตา</h1>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {d.next.map((e) => (
                <div key={e.t} style={{ ...glass, display: "flex", gap: 14, alignItems: "center", padding: "14px 16px", borderRadius: 20 }}>
                  <span style={{ flex: "none", width: 56, display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.1 }}>
                    <b style={{ fontFamily: "var(--font-display)", fontSize: 22 }}>{e.d}</b>
                    <span style={{ fontSize: 12, opacity: 0.75 }}>{e.mo}</span>
                  </span>
                  <span style={{ fontSize: 15, lineHeight: 1.5, fontWeight: 600 }}>{e.t}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 26 }}>
              <button type="button" onClick={share} style={{ flex: 1, height: 50, border: 0, borderRadius: 999, background: "#E87B35", color: "#0B1A38", font: "inherit", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>
                {shared ? "คัดลอกลิงก์แล้ว" : "แชร์ Wrap นี้"}
              </button>
              <Link href={back} style={{ flex: "none", height: 50, padding: "0 20px", borderRadius: 999, border: "1px solid rgba(255,255,255,.3)", color: "inherit", fontSize: 15, fontWeight: 600, lineHeight: "48px", textDecoration: "none" }}>
                กลับไปหน้าสรุป
              </Link>
            </div>
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: 20, right: 20, bottom: 26, display: "flex", alignItems: "center", gap: 10 }}>
        <button type="button" aria-label="ก่อนหน้า" disabled={i === 0} onClick={() => setI(Math.max(0, i - 1))} style={nav(i > 0)}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <span style={{ flex: 1, textAlign: "center", fontSize: 13, opacity: 0.75 }}>
          {i + 1} / {PAGES.length}
        </span>
        <button type="button" aria-label="ถัดไป" disabled={i === PAGES.length - 1} onClick={() => setI(Math.min(PAGES.length - 1, i + 1))} style={nav(i < PAGES.length - 1)}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Full-screen story viewer (DWrap): 390×844 card centred, help on both sides, ←/→ keys. */
export function WrapStory({ d, period }: { d: WrapData; period: Period }) {
  const [i, setI] = useState(0);
  const back = `/wrap/${period}`;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setI((x) => Math.min(4, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
      if (e.key === "Escape") window.location.href = back;
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [back]);

  return (
    <main className="fq-story" id="main">
      <Link href={back} aria-label="ปิด กลับไปหน้าสรุป" style={{ position: "absolute", top: 24, right: 28, width: 48, height: 48, borderRadius: 999, background: "rgba(255,255,255,.12)", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <X size={22} aria-hidden="true" />
      </Link>
      <Link href={back} style={{ position: "absolute", top: 30, left: 32, display: "flex", alignItems: "center", gap: 10, color: "#FFFFFF", textDecoration: "none" }}>
        <svg viewBox="0 0 120 100" width={34} height={28} aria-hidden="true">
          <rect x="10" y="10" width="16" height="80" rx="8" fill="#fff" />
          <rect x="10" y="10" width="48" height="16" rx="8" fill="#fff" />
          <rect x="10" y="38" width="36" height="14" rx="7" fill="#fff" />
          <rect x="62" y="10" width="50" height="16" rx="8" fill="#E87B35" />
          <rect x="79" y="10" width="16" height="80" rx="8" fill="#E87B35" />
          <rect x="31" y="74" width="10" height="16" rx="5" fill="#fff" />
          <rect x="45" y="62" width="10" height="28" rx="5" fill="#fff" />
          <rect x="59" y="50" width="10" height="40" rx="5" fill="#fff" />
          <circle cx="64" cy="38" r="5" fill="#E87B35" />
        </svg>
        <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>{d.kind}</b>
      </Link>
      <div className="fq-story-side" style={{ color: "#C9D4EC", fontSize: 15, lineHeight: 1.7 }}>
        <b style={{ color: "#FFFFFF", fontSize: 18, fontFamily: "var(--font-display)" }}>ดูแบบ Story</b>
        <p style={{ margin: "6px 0 0" }}>กดลูกศรด้านล่างการ์ดหรือปุ่ม ← → บนคีย์บอร์ดเพื่อเปลี่ยนหน้า หรือแตะแถบด้านบนเพื่อข้ามไปหน้าที่ต้องการ</p>
      </div>
      <div style={{ flex: "none", borderRadius: 34, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08)" }}>
        <Card d={d} i={i} setI={setI} back={back} period={period} />
      </div>
      <div className="fq-story-side" style={{ color: "#C9D4EC", fontSize: 15, lineHeight: 1.7 }}>
        <b style={{ color: "#FFFFFF", fontSize: 18, fontFamily: "var(--font-display)" }}>5 หน้า</b>
        <ol style={{ margin: "6px 0 0", paddingLeft: 20 }}>
          {PAGES.map((p, j) => (
            <li key={p} style={{ color: j === i ? "#FFFFFF" : undefined, fontWeight: j === i ? 700 : 400 }}>{p}</li>
          ))}
        </ol>
      </div>
    </main>
  );
}
