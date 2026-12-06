"use client";
import { useLang, useT } from "@/components/LangProvider";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Crown, Search, X } from "lucide-react";
import type { Plan, TopicGroup } from "@/lib/api/types";
import { save } from "@/lib/client-store";
import { TopicGrid, useTopicSelection } from "@/components/auth/TopicPicker";

export function TopicsManager({ groups, plan }: { groups: TopicGroup[]; plan: Plan }) {
  const tx = useT();
  const en = useLang() === "en";
  const pro = plan === "pro";
  const limit = pro ? null : 3;
  const { sel, setSel, hit, toggle } = useTopicSelection(limit);
  const [q, setQ] = useState("");
  const [saved, setSaved] = useState(false);
  const groupOf = (t: string) => (({ group, th }) => (en ? group : th))(groups.find((g) => g.topics.includes(t)) ?? { group: "", th: "" });
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return groups.map((g) => ({ ...g, topics: g.topics.filter((t) => !s || t.toLowerCase().includes(s)) })).filter((g) => g.topics.length);
  }, [groups, q]);

  return (
    <div className="fq-cols">
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 10, height: 52, padding: "0 16px", borderRadius: 16, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", color: "#6B768C" }}>
          <Search size={19} aria-hidden="true" />
          <input placeholder={tx("ค้นหาหัวข้อ เช่น Taxation", "Search topics, e.g. Taxation")} aria-label={tx("ค้นหาหัวข้อ", "Search topics")} value={q} onChange={(e) => setQ(e.target.value)} style={{ flex: 1, border: 0, outline: "none", font: "inherit", fontSize: 16, background: "transparent", color: "#0F1B33" }} />
        </label>
        {hit && (
          <p role="status" style={{ margin: 0, padding: "12px 16px", borderRadius: 14, background: "rgba(232,123,53,.12)", color: "#8A4113", fontSize: 14, fontWeight: 600 }}>
            {tx("ครบ 3 หัวข้อแล้ว เอาหัวข้อเดิมออกก่อน หรือใช้ Pro เพื่อติดตามได้ไม่จำกัด", "You have 3 topics. Remove one first, or use Pro to follow unlimited topics.")}
          </p>
        )}
        {filtered.length ? <TopicGrid groups={filtered} sel={sel} toggle={(t) => { toggle(t); setSaved(false); }} /> : <p style={{ margin: 0, color: "#5B6476" }}>{tx(`ไม่พบหัวข้อ “${q}”`, `No topic matches “${q}”`)}</p>}
      </div>
      <aside className="fq-m-first" style={{ position: "sticky", top: 24, display: "flex", flexDirection: "column", gap: 14 }}>
        <section style={{ padding: 20, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{tx("ติดตามอยู่", "Following")}</h2>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "#233C78" }}>
              {sel.length}
              {pro ? "" : "/3"}
            </b>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {sel.map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 14, background: "#F3F6FB" }}>
                <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                  <b style={{ fontSize: 14 }}>{t}</b>
                  <span style={{ fontSize: 12, color: "#6B768C" }}>{groupOf(t)}</span>
                </span>
                <button type="button" aria-label={tx(`เลิกติดตาม ${t}`, `Unfollow ${t}`)} onClick={() => { setSel(sel.filter((x) => x !== t)); setSaved(false); }} style={{ width: 32, height: 32, borderRadius: 10, border: 0, background: "#FFFFFF", color: "#5B6476", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
            {!pro &&
              Array.from({ length: Math.max(0, 3 - sel.length) }, (_, i) => (
                <div key={i} style={{ padding: 12, borderRadius: 14, border: "1.5px dashed #C3CAD6", fontSize: 13, color: "#6B768C", textAlign: "center" }}>
                  {tx("ว่าง เลือกหัวข้อทางซ้ายได้", "Empty. Pick topics on the left.")}
                </div>
              ))}
          </div>
          <p style={{ margin: "14px 0", fontSize: 13, lineHeight: 1.6, color: "#5B6476" }}>{pro ? tx("ผู้ใช้ Pro เปลี่ยนหัวข้อแล้วมีผลทันที", "Pro topic changes apply immediately") : tx("การเปลี่ยนหัวข้อมีผลตั้งแต่ข่าวรอบ 06:00 พรุ่งนี้ ข่าวที่ได้รับแล้วยังอยู่ใน News", "Topic changes apply from tomorrow's 06:00 round. News you already got stays in News.")}</p>
          <button
            type="button"
            className="fa-btn primary block"
            style={{ height: 48 }}
            disabled={sel.length === 0}
            onClick={() => {
              save("topics", sel);
              setSaved(true);
            }}
          >
            {saved ? tx("บันทึกแล้ว", "Saved") : tx("บันทึกการเปลี่ยนแปลง", "Save changes")}
          </button>
          <span role="status" className="fq-sr">{saved ? tx("บันทึกหัวข้อแล้ว", "Topics saved") : ""}</span>
        </section>
        {!pro && (
          <Link href="/pro" style={{ display: "flex", flexDirection: "column", gap: 6, padding: 18, borderRadius: 24, background: "linear-gradient(150deg, #233C78, #0B1A38)", color: "#FFFFFF", textDecoration: "none" }}>
            <Crown size={20} color="#FFB27F" aria-hidden="true" />
            <b style={{ fontSize: 16 }}>{tx("อยากติดตามมากกว่า 3 หัวข้อ", "Want more than 3 topics?")}</b>
            <span style={{ fontSize: 14, color: "#C9D4EC", lineHeight: 1.6 }}>{tx("Pro ไม่จำกัดหัวข้อ เปลี่ยนแล้วมีผลทันที", "Pro has unlimited topics, and changes apply immediately")}</span>
            <span style={{ marginTop: 6, fontSize: 14, fontWeight: 700, color: "#FFB27F" }}>{tx("ดู Pro", "See Pro")}</span>
          </Link>
        )}
      </aside>
    </div>
  );
}
