import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Row = { label: string; value?: string; href?: string; onClick?: () => void; danger?: boolean };

const rowStyle: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, minHeight: 56, padding: "0 18px", borderBottom: "1px solid rgba(15,27,51,.06)", textDecoration: "none", color: "#0F1B33", fontSize: 15, width: "100%", boxSizing: "border-box", background: "transparent", border: 0, font: "inherit", textAlign: "left", cursor: "pointer" };

function Inner({ r }: { r: Row }) {
  return (
    <>
      <span style={{ flex: 1, color: r.danger ? "#B4321F" : undefined }}>{r.label}</span>
      {r.value && <span style={{ fontSize: 14, color: "#6B768C" }}>{r.value}</span>}
      <ChevronRight size={18} color="#8D97A8" aria-hidden="true" />
    </>
  );
}

/** Settings group: blue caption + white rounded list (DProfile). */
export function ListGroup({ title, rows, children }: { title: string; rows?: Row[]; children?: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 style={{ margin: "0 4px 8px", fontSize: 13, fontWeight: 700, color: "#233C78" }}>{title}</h2>
      <div style={{ borderRadius: 22, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", overflow: "hidden" }}>
        {rows?.map((r) =>
          r.href ? (
            <Link key={r.label} href={r.href} style={{ ...rowStyle, borderBottom: "1px solid rgba(15,27,51,.06)" }}>
              <Inner r={r} />
            </Link>
          ) : (
            <button key={r.label} type="button" onClick={r.onClick} style={{ ...rowStyle, borderBottom: "1px solid rgba(15,27,51,.06)" }}>
              <Inner r={r} />
            </button>
          ),
        )}
        {children}
      </div>
    </section>
  );
}
