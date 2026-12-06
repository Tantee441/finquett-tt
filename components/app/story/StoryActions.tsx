"use client";
import { useEffect, useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import { load, save } from "@/lib/client-store";

const btn: React.CSSProperties = { width: 44, height: 44, border: 0, borderRadius: 999, background: "rgba(255,255,255,.92)", color: "#0F1B33", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };

/** Share + bookmark on the story hero. Saved ids live in localStorage until Supabase. */
export function StoryActions({ id, title }: { id: string; title: string }) {
  const [saved, setSaved] = useState(false);
  const [note, setNote] = useState("");
  useEffect(() => setSaved(load<string[]>("saved", []).includes(id)), [id]);

  function toggle() {
    const list = load<string[]>("saved", []);
    const next = list.includes(id) ? list.filter((x) => x !== id) : [id, ...list];
    save("saved", next);
    setSaved(next.includes(id));
    setNote(next.includes(id) ? "บันทึกแล้ว" : "เอาออกจากที่บันทึกแล้ว");
  }

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("คัดลอกลิงก์แล้ว");
      }
    } catch {
      /* user cancelled */
    }
  }

  return (
    <span style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8, alignItems: "center" }}>
      <span role="status" style={{ fontSize: 13, fontWeight: 600, color: "#FFFFFF", textShadow: "0 1px 4px rgba(0,0,0,.4)" }}>{note}</span>
      <button type="button" aria-label="แชร์" style={btn} onClick={share}>
        <Share2 size={19} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button type="button" aria-label={saved ? "เอาออกจากที่บันทึก" : "บันทึก"} aria-pressed={saved} style={btn} onClick={toggle}>
        <Bookmark size={19} strokeWidth={1.8} fill={saved ? "#E87B35" : "none"} color={saved ? "#E87B35" : "currentColor"} aria-hidden="true" />
      </button>
    </span>
  );
}

export function Feedback() {
  const [v, setV] = useState("");
  const b: React.CSSProperties = { height: 40, padding: "0 18px", borderRadius: 999, border: "1px solid rgba(15,27,51,.10)", background: "#FFFFFF", font: "inherit", fontSize: 14, cursor: "pointer" };
  if (v) return <p role="status" style={{ marginTop: 18, fontSize: 15, color: "#1E7A4C", fontWeight: 600 }}>ขอบคุณสำหรับความเห็น เราใช้ปรับปรุงสรุปข่าว</p>;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
      <span style={{ fontSize: 15, fontWeight: 600, marginRight: 6 }}>สรุปนี้ช่วยคุณไหม</span>
      <button type="button" style={b} onClick={() => setV("up")}>มีประโยชน์</button>
      <button type="button" style={b} onClick={() => setV("down")}>ไม่ถูกต้อง</button>
    </div>
  );
}
