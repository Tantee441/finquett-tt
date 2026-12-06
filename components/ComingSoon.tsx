import Link from "next/link";

/** Temporary page for routes the landing page links to but that are not built yet. */
export function ComingSoon({ title, note }: { title: string; note: string }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#F3F6FB" }}>
      <div className="lp-card" style={{ maxWidth: 440, padding: 32, textAlign: "center", display: "flex", flexDirection: "column", gap: 14 }}>
        <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 28, color: "#0F1B33" }}>{title}</h1>
        <p style={{ margin: 0, color: "#4A5468", lineHeight: 1.7 }}>{note}</p>
        <Link href="/" className="lp-btn dark" style={{ alignSelf: "center" }}>
          กลับหน้าแรก
        </Link>
      </div>
    </main>
  );
}
