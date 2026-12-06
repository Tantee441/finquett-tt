import Link from "next/link";
import { Lock } from "lucide-react";
import { getT } from "@/lib/lang-server";

type Row = { k: string; v: string };

/** Pro block: real rows for Pro; for Free, filler rows (never real data) blurred under a ProLock (HANDOFF §6.1). */
export async function ProSection({ title, lock, rows, count }: { title: string; lock: string; rows: Row[] | null; count: number }) {
  const t = await getT();
  const locked = rows === null;
  const shown = rows ?? Array.from({ length: Math.min(count, 4) }, () => ({ k: t("ข้อมูล Pro", "Pro data"), v: t("เนื้อหานี้แสดงเฉพาะสมาชิก Pro เท่านั้น", "This content is for Pro members only") }));
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "32px 0 12px" }}>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>{title}</h2>
        <span style={{ height: 22, padding: "0 9px", borderRadius: 999, background: "rgba(232,123,53,.16)", color: "#B4561A", fontSize: 11, fontWeight: 700, lineHeight: "22px" }}>Pro</span>
      </div>
      <div style={{ position: "relative", borderRadius: 24, overflow: "hidden" }}>
        <div aria-hidden={locked} style={locked ? { filter: "blur(7px)", userSelect: "none", pointerEvents: "none" } : undefined}>
          <div style={{ padding: 20, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", display: "flex", flexDirection: "column", gap: 10 }}>
            {shown.map((r, i) => (
              <div key={i} className="fq-prorow" style={{ display: "flex", gap: 14, padding: "8px 0", borderBottom: "1px solid rgba(15,27,51,.06)" }}>
                <span className="fq-prorow-k" style={{ flex: "none", width: 150, fontSize: 14, color: "#6B768C" }}>{r.k}</span>
                <span style={{ fontSize: 15, lineHeight: 1.55, fontWeight: 600 }}>{r.v}</span>
              </div>
            ))}
          </div>
        </div>
        {locked && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg, rgba(243,246,251,.15), rgba(243,246,251,.55))" }}>
            <Link href="/pro" className="fq-prolock" style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 22, background: "rgba(255,255,255,.95)", boxShadow: "0 14px 32px rgba(35,60,120,.16)", textDecoration: "none", color: "#0F1B33" }}>
              <span style={{ width: 40, height: 40, borderRadius: 999, background: "#233C78", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Lock size={18} aria-hidden="true" />
              </span>
              <span className="fq-prolock-tx" style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <b style={{ fontSize: 15 }}>{lock}</b>
                <span style={{ fontSize: 13, color: "#5B6476" }}>{t("ใช้ได้เมื่อเป็นสมาชิก Pro", "Available with Pro")}</span>
              </span>
              <span style={{ height: 38, padding: "0 16px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 14, fontWeight: 700, lineHeight: "38px" }}>{t("ทดลองฟรี 15 วัน", "Try free for 15 days")}</span>
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
