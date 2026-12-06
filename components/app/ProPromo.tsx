import Link from "next/link";

/** Navy upsell card used in right columns (DNews, DAI, DSaved). */
export function ProPromo({ title, body, cta = "ทดลองฟรี 15 วัน" }: { title: string; body: string; cta?: string }) {
  return (
    <Link href="/pro" style={{ display: "flex", flexDirection: "column", gap: 8, padding: 20, borderRadius: 24, background: "linear-gradient(150deg, #233C78, #0B1A38)", color: "#FFFFFF", textDecoration: "none" }}>
      <b style={{ fontFamily: "var(--font-display)", fontSize: 17 }}>{title}</b>
      <span style={{ fontSize: 13, lineHeight: 1.55, color: "#C4CEE3" }}>{body}</span>
      <span style={{ alignSelf: "flex-start", marginTop: 4, height: 38, padding: "0 16px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 13, fontWeight: 700, lineHeight: "38px" }}>{cta}</span>
    </Link>
  );
}
