import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { supabaseEnabled } from "@/lib/supabase/env";
import { proRows, roundMeta, suggestedAsks } from "@/lib/story";
import { AppShell } from "@/components/app/AppShell";
import { ArtThumb } from "@/components/ui/ArtThumb";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";
import { SourceCard } from "@/components/ui/SourceCard";
import { AdCard } from "@/components/ui/AdCard";
import { StoryActions, Feedback } from "@/components/app/story/StoryActions";
import { AskBox } from "@/components/app/story/AskBox";
import { ProSection } from "@/components/app/story/ProSection";
import { MobileStory } from "@/components/mobile/story/MobileStory";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const n = await api.getStory(id, "free");
  return { title: n?.title ?? "ไม่พบข่าว" };
}

const LANG: Record<string, string> = { en: "แปลจากภาษาอังกฤษ", zh: "แปลจากภาษาจีน", ja: "แปลจากภาษาญี่ปุ่น" };

export default async function StoryPage({ params }: Props) {
  const [{ id }, session] = await Promise.all([params, requireSession()]);
  const n = await api.getStory(id, session.plan);
  if (!n) notFound();
  const related = await api.getRelated(id, session.plan);
  if (supabaseEnabled() && session.userId !== "u_demo") {
    const { db } = await import("@/lib/supabase/server");
    void db().rpc("record_read", { p_user: session.userId, p_news: id, p_channel: "web" });
  }
  const free = session.plan === "free";
  const rows = proRows(n);
  const counts = n.proCounts ?? { facts: 6, timeline: 5 };

  return (
    <AppShell session={session} active="news" mobile={<MobileStory n={n} plan={session.plan} />}>
      <div className="fq-cols-read">
        <article style={{ minWidth: 0, maxWidth: 760 }}>
          <Link href="/news" style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 40, marginBottom: 14, fontSize: 14, fontWeight: 600, color: "#233C78", textDecoration: "none" }}>
            <ArrowLeft size={18} aria-hidden="true" />
            กลับไป News
          </Link>
          <div style={{ position: "relative", height: 340, borderRadius: 28, overflow: "hidden", marginBottom: 22 }}>
            <ArtThumb kind={n.art} style={{ width: "100%", height: "100%" }} />
            <StoryActions id={n.id} title={n.title} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
            <span style={{ height: 30, padding: "0 12px", borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", fontSize: 13, fontWeight: 700, lineHeight: "30px" }}>{n.category}</span>
            <ImportanceBadge level={n.importance} size="lg" />
            {n.translatedFrom && LANG[n.translatedFrom] && <span style={{ height: 30, padding: "0 12px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", color: "#5B6476", fontSize: 13, lineHeight: "28px" }}>{LANG[n.translatedFrom]}</span>}
          </div>
          <h1 style={{ margin: "0 0 10px", fontFamily: "var(--font-display)", fontSize: 38, lineHeight: 1.25, fontWeight: 700 }}>{n.title}</h1>
          <p style={{ margin: "0 0 24px", fontSize: 14, color: "#5B6476" }}>
            ข่าวรอบ {n.round.slot}, อ่าน {n.readMinutes ?? 3} นาที, สรุปจาก {n.sources?.length ?? 0} แหล่งข่าว
          </p>
          <section aria-label="AI สรุป" style={{ padding: 26, borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,.98), rgba(255,255,255,.78))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 16px 36px rgba(35,60,120,.10)", display: "flex", flexDirection: "column", gap: 14 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(232,123,53,.14)", color: "#B4561A", fontSize: 13, fontWeight: 700 }}>
                <Sparkles size={13} fill="currentColor" aria-hidden="true" />
                AI สรุป
              </span>
              <span style={{ fontSize: 13, color: "#6B768C" }}>สรุปจากต้นฉบับด้านล่างเท่านั้น</span>
            </span>
            {n.summary?.map((p, i) => (
              <p key={i} style={{ margin: 0, fontSize: 18, lineHeight: 1.8 }}>
                {p.text}{" "}
                <sup style={{ color: "#233C78", fontSize: 12, fontWeight: 700 }}>
                  {p.refs.map((r) => (
                    <a key={r} href={`#src-${r}`} style={{ color: "inherit", textDecoration: "none" }} aria-label={`แหล่งที่มา ${r}`}>
                      [{r}]
                    </a>
                  ))}
                </sup>
              </p>
            ))}
            {n.keyPoints && (
              <div style={{ padding: "16px 18px", borderRadius: 20, background: "rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 8 }}>
                <b style={{ fontSize: 15, color: "#233C78" }}>ประเด็นหลัก</b>
                {n.keyPoints.map((k) => (
                  <span key={k} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 16, lineHeight: 1.6 }}>
                    <span style={{ flex: "none", width: 6, height: 6, marginTop: 10, borderRadius: 9, background: "#E87B35" }} />
                    {k}
                  </span>
                ))}
              </div>
            )}
          </section>
          <Feedback newsId={n.id} />
          <h2 style={{ margin: "32px 0 12px", fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>แหล่งที่มา</h2>
          <div className="fq-grid2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {n.sources?.map((s) => (
              <div key={s.ref} id={`src-${s.ref}`} style={{ display: "flex", flexDirection: "column" }}>
                <SourceCard s={s} />
              </div>
            ))}
          </div>
          {free && (
            <div style={{ marginTop: 22 }}>
              <AdCard />
            </div>
          )}
          <ProSection title="ข้อเท็จจริงสำคัญ" lock={`ดูข้อเท็จจริงสำคัญ ${counts.facts} ข้อ`} rows={rows.facts} count={counts.facts} />
          <ProSection title="การวิเคราะห์โดย AI" lock="ดูการวิเคราะห์และผลกระทบ" rows={rows.analysis} count={4} />
          <ProSection title="ลำดับเหตุการณ์" lock={`ดูลำดับเหตุการณ์ ${counts.timeline} เหตุการณ์`} rows={rows.timeline} count={counts.timeline} />
          <p style={{ margin: "28px 0 0", fontSize: 13, lineHeight: 1.6, color: "#6B768C" }}>ลิขสิทธิ์ข่าวเป็นของสำนักข่าวต้นทาง แอปแสดงเฉพาะสรุปและลิงก์ไปยังต้นฉบับ เนื้อหาจาก AI อาจคลาดเคลื่อน ไม่ใช่คำแนะนำการลงทุน</p>
          <Link href={`/story/${n.id}/ask`} className="fq-only-tablet" style={{ marginTop: 22, height: 52, borderRadius: 999, background: "#233C78", color: "#FFFFFF", fontSize: 15, fontWeight: 700, lineHeight: "52px", textAlign: "center", textDecoration: "none" }}>
            ถาม AI เกี่ยวกับข่าวนี้
          </Link>
        </article>
        <aside className="fq-only-desktop" style={{ display: "flex", flexDirection: "column", gap: 18, minWidth: 0, paddingTop: 54, position: "sticky", top: 24 }}>
          <AskBox id={n.id} asks={suggestedAsks(n)} />
          <section aria-label="ข่าวที่เกี่ยวข้อง" style={{ padding: 18, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" }}>
            <h2 style={{ margin: "0 0 6px", fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700 }}>ข่าวที่เกี่ยวข้อง</h2>
            {related.map((r) => (
              <Link key={r.id} href={`/story/${r.id}`} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(15,27,51,.06)", textDecoration: "none", color: "#0F1B33" }}>
                <span style={{ flex: "none", width: 64, height: 52, borderRadius: 12, overflow: "hidden" }}>
                  <ArtThumb kind={r.art} style={{ width: "100%", height: "100%" }} />
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <b style={{ fontSize: 14, lineHeight: 1.45, fontWeight: 600 }}>{r.title}</b>
                  <span style={{ fontSize: 12, color: "#6B768C" }}>{roundMeta(r)}</span>
                </span>
              </Link>
            ))}
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
