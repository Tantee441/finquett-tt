import Link from "next/link";
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react";
import type { NewsItem, Plan } from "@/lib/api/types";
import { localizeMeta, minutesAgoText } from "@/lib/format";
import { proRows } from "@/lib/story";
import { getLang, getT } from "@/lib/lang-server";
import { ArtThumb } from "@/components/ui/ArtThumb";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";
import { LogoSlot } from "@/components/ui/SourceCard";
import { StoryActions, Feedback } from "@/components/app/story/StoryActions";
import { ProSection } from "@/components/app/story/ProSection";
import { MAd } from "../MobileParts";

const LANG: Record<string, string> = { en: "แปลจากภาษาอังกฤษ", zh: "แปลจากภาษาจีน", ja: "แปลจากภาษาญี่ปุ่น" };
const LANG_EN: Record<string, string> = { th: "Translated from Thai", zh: "Translated from Chinese", ja: "Translated from Japanese" };

/** Phone story reader (design/source/PStory, PStoryPro). */
export async function MobileStory({ n, plan }: { n: NewsItem; plan: Plan }) {
  const lang = await getLang();
  const t = await getT();
  const langLabel = n.translatedFrom ? (lang === "en" ? LANG_EN : LANG)[n.translatedFrom] : undefined;
  const free = plan === "free";
  const rows = proRows(n, lang);
  const counts = n.proCounts ?? { facts: 6, timeline: 5 };
  const when = n.minutesAgo != null ? minutesAgoText(n.minutesAgo, lang) : t(`ข่าวรอบ ${n.round.slot}`, `${n.round.slot} round`);
  return (
    <div style={{ paddingBottom: 100 }}>
      <div style={{ position: "relative", height: 320 }}>
        <span style={{ position: "absolute", inset: 0, display: "flex" }}>
          <ArtThumb kind={n.art} />
        </span>
        <span aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,12,26,.35) 0%, rgba(7,12,26,0) 40%)" }} />
        <Link href="/news" aria-label={t("ย้อนกลับ", "Back")} style={{ position: "absolute", top: 16, left: 16, width: 44, height: 44, borderRadius: 999, background: "rgba(255,255,255,.88)", color: "#0F1B33", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <StoryActions id={n.id} title={n.title} />
      </div>
      <article style={{ position: "relative", marginTop: -36, padding: "24px 20px 0", borderRadius: "32px 32px 0 0", background: "#F3F6FB" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", fontSize: 13, fontWeight: 700, lineHeight: "28px" }}>{n.category}</span>
          <ImportanceBadge level={n.importance} size="lg" />
          {langLabel && <span style={{ height: 28, padding: "0 12px", borderRadius: 999, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", color: "#5B6476", fontSize: 13, lineHeight: "26px" }}>{langLabel}</span>}
        </div>
        <h1 style={{ margin: "0 0 10px", fontFamily: "var(--font-display)", fontSize: 28, lineHeight: 1.3, fontWeight: 700 }}>{n.title}</h1>
        <p style={{ margin: "0 0 20px", fontSize: 13, color: "#5B6476" }}>
          {when}, {t(`อ่าน ${n.readMinutes ?? 3} นาที, สรุปจาก ${n.sources?.length ?? 0} แหล่งข่าว`, `${n.readMinutes ?? 3} min read, summarized from ${n.sources?.length ?? 0} sources`)}
        </p>
        <section aria-label={t("AI สรุป", "AI summary")} style={{ padding: 20, borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,.98), rgba(255,255,255,.78))", border: "1px solid rgba(255,255,255,.9)", boxShadow: "0 16px 36px rgba(35,60,120,.10)", display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 28, padding: "0 12px", borderRadius: 999, background: "rgba(232,123,53,.14)", color: "#B4561A", fontSize: 13, fontWeight: 700 }}>
              <Sparkles size={13} fill="currentColor" aria-hidden="true" />
              {t("AI สรุป", "AI summary")}
            </span>
            <span style={{ fontSize: 12, color: "#6B768C" }}>{t("สรุปจากต้นฉบับด้านล่างเท่านั้น", "Summarized only from the sources below")}</span>
          </div>
          {n.summary?.map((p, i) => (
            <p key={i} style={{ margin: 0, fontSize: 17, lineHeight: 1.75 }}>
              {p.text}{" "}
              <sup style={{ color: "#233C78", fontSize: 11, fontWeight: 700 }}>
                {p.refs.map((r) => (
                  <a key={r} href={`#m-src-${r}`} style={{ color: "inherit", textDecoration: "none" }} aria-label={t(`แหล่งที่มา ${r}`, `Source ${r}`)}>
                    [{r}]
                  </a>
                ))}
              </sup>
            </p>
          ))}
          {n.keyPoints && (
            <div style={{ padding: "14px 16px", borderRadius: 20, background: "rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 8 }}>
              <b style={{ fontSize: 14, color: "#233C78" }}>{t("ประเด็นหลัก", "Key points")}</b>
              {n.keyPoints.map((k) => (
                <span key={k} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 15, lineHeight: 1.55 }}>
                  <span style={{ flex: "none", width: 6, height: 6, marginTop: 9, borderRadius: 9, background: "#E87B35" }} />
                  {k}
                </span>
              ))}
            </div>
          )}
        </section>
        {free && <Feedback newsId={n.id} />}
        <h2 style={{ margin: "28px 0 12px", fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 700 }}>{t("แหล่งที่มา", "Sources")}</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {n.sources?.map((s) => (
            <a key={s.ref} id={`m-src-${s.ref}`} href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 20, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", textDecoration: "none", color: "#0F1B33" }}>
              <span style={{ flex: "none", width: 20, fontSize: 12, fontWeight: 700, color: "#233C78" }}>[{s.ref}]</span>
              <LogoSlot size={44} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <b style={{ fontSize: 14 }}>{s.name}</b>
                <span style={{ fontSize: 13, lineHeight: 1.45, color: "#5B6476", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</span>
                <span style={{ fontSize: 12, color: "#6B768C" }}>{localizeMeta(s.meta, lang)}</span>
              </span>
              <span style={{ flex: "none", display: "flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: "#233C78" }}>
                {t("ต้นฉบับ", "Original")}
                <ExternalLink size={13} aria-hidden="true" />
                <span className="fq-sr">{t("(เปิดแท็บใหม่)", "(opens in a new tab)")}</span>
              </span>
            </a>
          ))}
        </div>
        {free && (
          <div style={{ marginTop: 20 }}>
            <MAd />
          </div>
        )}
        <ProSection title={t("ข้อเท็จจริงสำคัญ", "Key facts")} lock={t(`ดูข้อเท็จจริงสำคัญ ${counts.facts} ข้อ`, `See ${counts.facts} key facts`)} rows={rows.facts} count={counts.facts} />
        <ProSection title={t("การวิเคราะห์โดย AI", "AI analysis")} lock={t("ดูการวิเคราะห์และผลกระทบ", "See the analysis and impact")} rows={rows.analysis} count={4} />
        <ProSection title={t("ลำดับเหตุการณ์", "Timeline")} lock={t(`ดูลำดับเหตุการณ์ ${counts.timeline} เหตุการณ์`, `See ${counts.timeline} timeline events`)} rows={rows.timeline} count={counts.timeline} />
        {!free && <Feedback newsId={n.id} />}
        <p style={{ margin: "14px 0 0", fontSize: 12, lineHeight: 1.6, color: "#6B768C" }}>{t("ลิขสิทธิ์ข่าวเป็นของสำนักข่าวต้นทาง แอปแสดงเฉพาะสรุปและลิงก์ไปยังต้นฉบับ เนื้อหาจาก AI อาจคลาดเคลื่อน ไม่ใช่คำแนะนำการลงทุน", "News copyright belongs to the original publishers. The app shows only summaries and links to the originals. AI content may contain errors and is not investment advice.")}</p>
      </article>
      <Link href={`/story/${n.id}/ask`} style={{ position: "fixed", left: "50%", bottom: 24, zIndex: 30, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 10, height: 56, padding: "0 24px", borderRadius: 999, background: "#233C78", color: "#FFFFFF", fontSize: 16, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap", boxShadow: "0 14px 34px rgba(35,60,120,.35)" }}>
        <Sparkles size={18} aria-hidden="true" />
        {t("ถาม AI เกี่ยวกับข่าวนี้", "Ask AI about this story")}
      </Link>
    </div>
  );
}
