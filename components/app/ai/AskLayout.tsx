"use client";
import Link from "next/link";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { NewsItem } from "@/lib/api/types";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";
import { LogoSlot } from "@/components/ui/SourceCard";
import { Chat } from "./Chat";

const card: React.CSSProperties = { padding: 18, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" };

export function AskLayout({ story, initialQ, showStory = true }: { story: NewsItem | null; initialQ?: string; showStory?: boolean }) {
  const [refs, setRefs] = useState<number[]>([]);
  const used = (story?.sources ?? []).filter((s) => refs.includes(s.ref));
  return (
    <div className="fq-cols">
      <Chat story={story} initialQ={initialQ} onSources={setRefs} sample={showStory} />
      <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {story && showStory ? (
          <section style={card}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#233C78" }}>ข่าวที่กำลังถาม</span>
            <div style={{ margin: "10px 0", height: 140, borderRadius: 18, background: "linear-gradient(150deg, #2C4A8F, #0B1A38)", display: "flex", alignItems: "flex-start", padding: 14, boxSizing: "border-box" }}>
              <ImportanceBadge level={story.importance} size="md" short />
            </div>
            <b style={{ display: "block", fontSize: 16, lineHeight: 1.45 }}>{story.title}</b>
            <p style={{ margin: "8px 0 12px", fontSize: 14, lineHeight: 1.6, color: "#4A5468" }}>{story.teaser}</p>
            <Link href={`/story/${story.id}`} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, height: 42, borderRadius: 12, background: "#F3F6FB", color: "#233C78", fontSize: 14, fontWeight: 700, textDecoration: "none" }}>
              อ่านข่าวเต็ม
            </Link>
          </section>
        ) : (
          <section style={{ padding: 18, borderRadius: 24, background: "rgba(35,60,120,.06)" }}>
            <b style={{ display: "block", marginBottom: 6, fontSize: 15 }}>AI ตอบจากข่าวเท่านั้น</b>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: "#4A5468" }}>ทุกคำตอบอ้างอิงข่าวในแอป กดเลขอ้างอิงเพื่อเปิดต้นฉบับ คำตอบอาจคลาดเคลื่อนและไม่ใช่คำแนะนำการลงทุน</p>
          </section>
        )}
        {used.length > 0 && (
          <section style={card}>
            <h2 style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 700 }}>แหล่งที่มาของคำตอบ</h2>
            {used.map((s) => (
              <a key={s.ref} href={s.url} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderTop: "1px solid rgba(15,27,51,.06)", textDecoration: "none", color: "#0F1B33" }}>
                <LogoSlot size={32} radius={10} />
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>
                  [{s.ref}] {s.name}
                </span>
                <ExternalLink size={15} color="#8D97A8" aria-hidden="true" />
              </a>
            ))}
          </section>
        )}
      </aside>
    </div>
  );
}
