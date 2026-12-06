import Link from "next/link";

/** Ad slot for free users only (HANDOFF §5). Callers must not render it for Pro. */
export function AdCard({ height = 140 }: { height?: number }) {
  return (
    <aside aria-label="โฆษณา" style={{ padding: 16, borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)", display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#8D97A8" }}>
        <span style={{ height: 18, padding: "0 6px", borderRadius: 6, border: "1px solid rgba(15,27,51,.14)", fontWeight: 700, lineHeight: "16px" }}>โฆษณา</span>ชื่อผู้สนับสนุน
      </span>
      <span aria-hidden="true" style={{ height, borderRadius: 14, background: "repeating-linear-gradient(135deg, #EEF2F8 0 10px, #E4E9F2 10px 20px)", color: "#8D9AB3", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
        พื้นที่โฆษณา 300×{height}
      </span>
      <b style={{ fontSize: 15, lineHeight: 1.45, fontWeight: 600 }}>ข้อความโฆษณาไม่เกินสองบรรทัด วางตรงนี้</b>
      <Link href="/pro" style={{ alignSelf: "flex-start", fontSize: 12, fontWeight: 600, color: "#5B6476" }}>
        ปิดโฆษณาด้วย Pro
      </Link>
    </aside>
  );
}
