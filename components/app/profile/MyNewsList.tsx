"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark, Crown, Heart } from "lucide-react";
import type { NewsItem, Plan } from "@/lib/api/types";
import { load, save, DEMO_LIKED, DEMO_SAVED } from "@/lib/client-store";
import { Segmented } from "@/components/ui/Chips";
import { ART } from "@/lib/wraps";
import { shortDate } from "@/lib/story";
import { useLang } from "@/components/LangProvider";
import { makeT, type Lang } from "@/lib/i18n";

type Tab = "liked" | "saved";
const SEED = { liked: DEMO_LIKED, saved: DEMO_SAVED };

function when(tab: Tab, iso: string, lang: Lang) {
  if (lang === "en") {
    const verb = tab === "liked" ? "Liked" : "Saved";
    const today = process.env.NEXT_PUBLIC_SUPABASE_URL ? new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10) : "2026-12-05";
    const diff = Math.round((Date.parse(today) - Date.parse(iso)) / 86400000);
    return diff === 0 ? `${verb} today` : diff === 1 ? `${verb} yesterday` : `${verb} ${shortDate(iso, lang)}`;
  }
  const verb = tab === "liked" ? "ถูกใจ" : "บันทึก";
  const today = process.env.NEXT_PUBLIC_SUPABASE_URL ? new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10) : "2026-12-05";
  const diff = Math.round((Date.parse(today) - Date.parse(iso)) / 86400000);
  if (diff === 0) return `${verb}เมื่อวันนี้`;
  if (diff === 1) return `${verb}เมื่อวาน`;
  return `${verb}เมื่อ ${shortDate(iso)}`;
}

export function MyNewsList({ news, plan, initial }: { news: NewsItem[]; plan: Plan; initial: Tab }) {
  const lang = useLang();
  const t = makeT(lang);
  const pro = plan === "pro";
  const [tab, setTab] = useState<Tab>(initial);
  const [ids, setIds] = useState<{ liked: string[]; saved: string[] }>(SEED);
  useEffect(() => setIds({ liked: load("liked", DEMO_LIKED), saved: load("saved", DEMO_SAVED) }), []);

  const locked = tab === "saved" && !pro;
  const items = ids[tab].map((id) => news.find((n) => n.id === id)).filter((n): n is NewsItem => !!n);
  const remove = (id: string) => {
    const next = ids[tab].filter((x) => x !== id);
    save(tab, next);
    setIds({ ...ids, [tab]: next });
  };

  return (
    <>
      <div style={{ marginBottom: 20 }}>
        <Segmented
          role="tablist"
          label={t("ประเภทข่าว", "News type")}
          value={tab}
          onChange={(k) => setTab(k as Tab)}
          options={[
            { key: "liked", label: t(`ถูกใจ (${ids.liked.length})`, `Liked (${ids.liked.length})`) },
            { key: "saved", label: pro ? t(`บันทึกไว้ (${ids.saved.length})`, `Saved (${ids.saved.length})`) : t("บันทึกไว้ (Pro)", "Saved (Pro)") },
          ]}
        />
      </div>
      {locked ? (
        <div className="fq-lockhero" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) auto", gap: 24, alignItems: "center", padding: 32, borderRadius: 28, background: "linear-gradient(150deg, #233C78, #0B1A38)", color: "#FFFFFF" }}>
          <div>
            <Crown size={24} color="#FFB27F" aria-hidden="true" />
            <h2 style={{ margin: "10px 0 8px", fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 700 }}>{t("บันทึกข่าวไว้อ่านทีหลัง", "Save news to read later")}</h2>
            <p style={{ margin: 0, maxWidth: 520, fontSize: 16, lineHeight: 1.7, color: "#C9D4EC" }}>{t("เก็บข่าวสำคัญไว้ในที่เดียว พร้อมสรุปจาก AI ใช้ได้เมื่อเป็นสมาชิก Pro", "Keep important news in one place with AI summaries. Available with Pro.")}</p>
          </div>
          <Link href="/pro" className="fa-btn accent">{t("ทดลอง Pro ฟรี 15 วัน", "Try Pro free for 15 days")}</Link>
        </div>
      ) : items.length ? (
        <>
          <p style={{ margin: "0 0 14px", fontSize: 14, color: "#5B6476" }}>{tab === "liked" ? t("ข่าวที่คุณกดถูกใจ เรียงจากล่าสุด", "News you liked, newest first") : t("ข่าวที่บันทึกไว้อ่านทีหลัง", "News saved to read later")}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
            {items.map((n) => (
              <article key={n.id} className="fq-saved-card" style={{ display: "flex", flexDirection: "column", borderRadius: 24, overflow: "hidden", background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" }}>
                <div className="fq-saved-art" style={{ height: 120, background: ART[n.art] }} />
                <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <span style={{ fontSize: 12, color: "#6B768C" }}>{n.category}</span>
                  <Link href={`/story/${n.id}`} className="fq-card-link" style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.45, color: "#0F1B33", textDecoration: "none" }}>{n.title}</Link>
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 6 }}>
                    <span style={{ fontSize: 12, color: "#6B768C" }}>{when(tab, n.round.date, lang)}</span>
                    <button type="button" aria-label={`${tab === "liked" ? t("เลิกถูกใจ", "Unlike") : t("เอาออกจากที่บันทึก", "Remove from saved")}: ${n.title}`} onClick={() => remove(n.id)} style={{ width: 36, height: 36, borderRadius: 12, border: 0, background: "#F3F6FB", color: "#B4561A", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {tab === "liked" ? <Heart size={18} fill="currentColor" aria-hidden="true" /> : <Bookmark size={18} fill="currentColor" aria-hidden="true" />}
                    </button>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div style={{ padding: 48, borderRadius: 28, border: "1.5px dashed #C3CAD6", textAlign: "center" }}>
          <b style={{ display: "block", fontSize: 18, marginBottom: 6 }}>{tab === "liked" ? t("ยังไม่มีข่าวที่ถูกใจ", "No liked news yet") : t("ยังไม่มีข่าวที่บันทึกไว้", "No saved news yet")}</b>
          <span style={{ fontSize: 15, color: "#5B6476" }}>{tab === "liked" ? t("กดรูปหัวใจที่หน้าอ่านข่าว ข่าวจะมาอยู่ที่นี่", "Tap the heart on a story and it will appear here") : t("กดรูปบุ๊กมาร์กที่หน้าอ่านข่าว ข่าวจะมาอยู่ที่นี่", "Tap the bookmark on a story and it will appear here")}</span>
        </div>
      )}
    </>
  );
}
