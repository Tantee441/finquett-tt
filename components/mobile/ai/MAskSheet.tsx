import Link from "next/link";
import { Lock, X } from "lucide-react";
import type { NewsItem } from "@/lib/api/types";
import { Chat } from "@/components/app/ai/Chat";

/** Phone chat sheet over the story (design/source/PAskAI). */
export function MAskSheet({ story, initialQ, back, about, showStory = true }: { story: NewsItem | null; initialQ?: string; back: string; about: string; showStory?: boolean }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#0E2147" }}>
      {showStory && story && (
        <Link href={back} style={{ display: "block", padding: "20px 20px 28px", color: "#FFFFFF", textDecoration: "none", opacity: 0.6 }}>
          <b style={{ display: "block", fontFamily: "var(--font-display)", fontSize: 20, lineHeight: 1.3 }}>{story.title}</b>
        </Link>
      )}
      <section aria-label="ถาม AI" style={{ flex: 1, marginTop: showStory && story ? 0 : 24, boxSizing: "border-box", padding: "8px 20px 20px", borderRadius: "32px 32px 0 0", background: "#F3F6FB", boxShadow: "0 -10px 40px rgba(11,26,56,.25)", display: "flex", flexDirection: "column", gap: 12 }}>
        <span aria-hidden="true" style={{ width: 40, height: 5, borderRadius: 9, background: "rgba(15,27,51,.12)", margin: "4px auto 6px" }} />
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>ถาม AI</h1>
            <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, color: "#5B6476" }}>
              <Lock size={12} aria-hidden="true" />
              {about}, ไม่เก็บประวัติ
            </span>
          </div>
          <Link href={back} aria-label="ปิด" style={{ width: 44, height: 44, display: "flex", alignItems: "center", justifyContent: "center", color: "#0F1B33" }}>
            <X size={22} aria-hidden="true" />
          </Link>
        </div>
        <Chat story={story} initialQ={initialQ} sample={showStory} compact />
      </section>
    </div>
  );
}
