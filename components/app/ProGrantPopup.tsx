"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Crown, Globe, LineChart, Sparkles, Zap } from "lucide-react";
import { useT } from "@/components/LangProvider";

type Grant = { id: string; title: string; body: string };

/**
 * Welcome popup after an admin gives a member Pro (notification kind "pro", see
 * lib/server/pro-grant.ts). Shows once: "เริ่มต้นใช้งาน" marks it read.
 */
export function ProGrantPopup() {
  const t = useT();
  const router = useRouter();
  const [grant, setGrant] = useState<Grant | null>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/me/pro-grant", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { grant: Grant | null } | null) => live && d?.grant && setGrant(d.grant))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!grant) return;
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && done();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grant]);

  function done() {
    setGrant(null);
    void fetch("/api/me/pro-grant", { method: "POST" }).catch(() => {});
    router.refresh(); // plan badges and locked sections pick up Pro
  }

  if (!grant) return null;
  const perks = [
    [Zap, t("ข่าวสำคัญมากแบบเรียลไทม์ ไม่ต้องรอรอบ", "High-importance news in real time, no waiting for a round")],
    [Sparkles, t("ข้อเท็จจริง การวิเคราะห์ และลำดับเหตุการณ์ของทุกข่าว", "Key facts, analysis and timeline for every story")],
    [Globe, t("ติดตามได้ทุกหมวด เปลี่ยนแล้วมีผลทันที", "Follow every category; changes apply instantly")],
    [LineChart, t("Finance Wrap สรุปรายสัปดาห์และรายเดือน", "Weekly and monthly Finance Wrap")],
    [Bookmark, t("บันทึกข่าว ค้นย้อนหลังได้ทั้งหมด ไม่มีโฆษณา", "Save stories, search the full archive, no ads")],
  ] as const;

  return (
    <div role="presentation" onClick={(e) => e.target === e.currentTarget && done()} style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "rgba(11,26,56,.55)", backdropFilter: "blur(4px)" }}>
      <div role="dialog" aria-modal="true" aria-labelledby="fq-pro-grant-title" style={{ width: "100%", maxWidth: 420, maxHeight: "calc(100vh - 40px)", overflowY: "auto", borderRadius: 28, background: "#FFFFFF", boxShadow: "0 24px 60px rgba(11,26,56,.35)" }}>
        <div style={{ padding: "28px 24px 22px", borderRadius: "28px 28px 0 0", background: "linear-gradient(150deg, #233C78, #0B1A38)", color: "#FFFFFF", textAlign: "center" }}>
          <span aria-hidden="true" style={{ display: "inline-flex", width: 56, height: 56, borderRadius: 999, alignItems: "center", justifyContent: "center", background: "rgba(255,178,127,.16)", marginBottom: 12 }}>
            <Crown size={28} color="#FFB27F" />
          </span>
          <h2 id="fq-pro-grant-title" style={{ margin: "0 0 6px", fontFamily: "var(--font-display)", fontSize: 22, lineHeight: 1.35 }}>
            {grant.title}
          </h2>
          <p style={{ margin: 0, fontSize: 14, color: "#C9D4EC" }}>{grant.body}</p>
        </div>
        <div style={{ padding: "20px 24px 24px" }}>
          <p style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "#33405A" }}>{t("สิ่งที่คุณใช้ได้ตอนนี้", "What you can do now")}</p>
          <ul style={{ listStyle: "none", margin: "0 0 20px", padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            {perks.map(([Icon, text]) => (
              <li key={text} style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 14, lineHeight: 1.5, color: "#0F1B33" }}>
                <span aria-hidden="true" style={{ flex: "none", width: 30, height: 30, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(232,123,53,.12)", color: "#B4561A" }}>
                  <Icon size={16} />
                </span>
                <span style={{ paddingTop: 5 }}>{text}</span>
              </li>
            ))}
          </ul>
          <button ref={btn} type="button" className="fa-btn primary block" style={{ height: 50 }} onClick={done}>
            {t("เริ่มต้นใช้งาน", "Get started")}
          </button>
        </div>
      </div>
    </div>
  );
}
