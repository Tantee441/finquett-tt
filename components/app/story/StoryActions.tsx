"use client";
import { useEffect, useState } from "react";
import { Bookmark, Heart, Share2 } from "lucide-react";
import { load, save, DEMO_LIKED, DEMO_SAVED } from "@/lib/client-store";
import { useT } from "@/components/LangProvider";

const btn: React.CSSProperties = { width: 44, height: 44, border: 0, borderRadius: 999, background: "rgba(255,255,255,.92)", color: "#0F1B33", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };

/** Share + bookmark on the story hero. Saved ids live in localStorage until Supabase. */
export function StoryActions({ id, title }: { id: string; title: string }) {
  const t = useT();
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => {
    setSaved(load<string[]>("saved", DEMO_SAVED).includes(id));
    setLiked(load<string[]>("liked", DEMO_LIKED).includes(id));
  }, [id]);

  function flip(key: "saved" | "liked", seed: string[]) {
    const list = load<string[]>(key, seed);
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    save(key, next);
    return next.includes(id);
  }
  function toggle() {
    const on = flip("saved", DEMO_SAVED);
    setSaved(on);
    setNote(on ? t("บันทึกแล้ว", "Saved") : t("เอาออกจากที่บันทึกแล้ว", "Removed from saved"));
  }
  function like() {
    const on = flip("liked", DEMO_LIKED);
    setLiked(on);
    setNote(on ? t("ถูกใจแล้ว", "Liked") : t("เลิกถูกใจแล้ว", "Unliked"));
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote(t("คัดลอกลิงก์แล้ว", "Link copied"));
      }
    } catch {
      /* user cancelled */
    }
  }

  return (
    <span style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8, alignItems: "center" }}>
      <span role="status" style={{ fontSize: 13, fontWeight: 600, color: "#FFFFFF", textShadow: "0 1px 4px rgba(0,0,0,.4)" }}>{note}</span>
      <button type="button" aria-label={t("แชร์", "Share")} style={btn} onClick={share}>
        <Share2 size={19} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button type="button" aria-label={t("ถูกใจ", "Like")} aria-pressed={liked} style={btn} onClick={like}>
        <Heart size={19} strokeWidth={1.8} fill={liked ? "#E87B35" : "none"} color={liked ? "#E87B35" : "currentColor"} aria-hidden="true" />
      </button>
      <button type="button" aria-label={saved ? t("เอาออกจากที่บันทึก", "Remove from saved") : t("บันทึก", "Save")} aria-pressed={saved} style={btn} onClick={toggle}>
        <Bookmark size={19} strokeWidth={1.8} fill={saved ? "#E87B35" : "none"} color={saved ? "#E87B35" : "currentColor"} aria-hidden="true" />
      </button>
    </span>
  );
}

export function Feedback({ newsId }: { newsId?: string }) {
  const t = useT();
  const [v, setV] = useState("");
  function vote(x: "up" | "down") {
    setV(x);
    if (newsId) void fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ newsId, vote: x, target: "summary" }) }).catch(() => {});
  }
  const b: React.CSSProperties = { height: 40, padding: "0 18px", borderRadius: 999, border: "1px solid rgba(15,27,51,.10)", background: "#FFFFFF", font: "inherit", fontSize: 14, cursor: "pointer" };
  if (v) return <p role="status" style={{ marginTop: 18, fontSize: 15, color: "#1E7A4C", fontWeight: 600 }}>{t("ขอบคุณสำหรับความเห็น เราใช้ปรับปรุงสรุปข่าว", "Thanks for your feedback. We use it to improve our summaries.")}</p>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
      <span style={{ fontSize: 15, fontWeight: 600, marginRight: 6 }}>{t("สรุปนี้ช่วยคุณไหม", "Was this summary helpful?")}</span>
      <button type="button" style={b} onClick={() => vote("up")}>{t("มีประโยชน์", "Helpful")}</button>
      <button type="button" style={b} onClick={() => vote("down")}>{t("ไม่ถูกต้อง", "Inaccurate")}</button>
    </div>
  );
}
