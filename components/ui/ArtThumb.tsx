import type { ArtKind } from "@/lib/api/types";

/** Category illustration on a blue grid (design/source/MArt.dc.html). Fills its parent. */
export function ArtThumb({ kind, className, style }: { kind: ArtKind; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        width: "100%",
        height: "100%",
        minHeight: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        backgroundColor: "#0E2147",
        backgroundImage: "linear-gradient(rgba(47,91,168,.35) 1px, transparent 1px), linear-gradient(90deg, rgba(47,91,168,.35) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
        ...style,
      }}
    >
      <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%" }}>
        {ART[kind]}
      </svg>
    </span>
  );
}

const ART: Record<ArtKind, React.ReactNode> = {
  bank: (
    <>
      <path d="M58 44 L100 20 L142 44Z" fill="#DCE6F6" />
      {[66, 82, 98, 114, 130].map((x) => (
        <rect key={x} x={x} y="48" width="9" height="40" fill="#B7CBEB" />
      ))}
      <rect x="56" y="88" width="88" height="7" fill="#DCE6F6" />
      <circle cx="100" cy="35" r="4" fill="#E87B35" />
    </>
  ),
  line: (
    <>
      <path d="M20 92 L45 72 L65 84 L90 60 L115 68 L140 44 L165 30 V108 H20Z" fill="#2F5BA8" fillOpacity=".5" />
      <path d="M20 92 L45 72 L65 84 L90 60 L115 68 L140 44 L165 30" fill="none" stroke="#DCE6F6" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="165" cy="30" r="5" fill="#E87B35" />
    </>
  ),
  globe: (
    <>
      <circle cx="100" cy="60" r="36" fill="none" stroke="#DCE6F6" strokeWidth="2" />
      <ellipse cx="100" cy="60" rx="16" ry="36" fill="none" stroke="#B7CBEB" strokeWidth="1.5" />
      <path d="M64 60H136M68 43H132M68 77H132" stroke="#B7CBEB" strokeWidth="1.2" />
      <path d="M50 86 Q100 0 152 54" fill="none" stroke="#E87B35" strokeWidth="2" strokeDasharray="5 4" />
    </>
  ),
  bars: (
    <>
      {[
        [52, 66, 30],
        [70, 50, 46],
        [88, 60, 36],
        [106, 38, 58],
        [124, 56, 40],
      ].map(([x, y, h]) => (
        <rect key={x} x={x} y={y} width="10" height={h} rx="3" fill="#B7CBEB" />
      ))}
      <rect x="142" y="30" width="10" height="66" rx="3" fill="#E87B35" />
      <path d="M40 98H164" stroke="#DCE6F6" strokeWidth="2" />
    </>
  ),
  shield: (
    <>
      <path d="M100 20 L128 32 V58 C128 78 114 90 100 98 C86 90 72 78 72 58 V32Z" fill="#B7CBEB" />
      <path d="M89 58 l8 9 l16 -18" fill="none" stroke="#0E2147" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="134" cy="26" r="4" fill="#E87B35" />
    </>
  ),
  coins: (
    <>
      {[88, 76, 64, 52].map((cy) => (
        <ellipse key={cy} cx="100" cy={cy} rx="30" ry="9" fill="#B7CBEB" stroke="#0E2147" strokeWidth="2" />
      ))}
      <ellipse cx="100" cy="40" rx="30" ry="9" fill="#E87B35" stroke="#0E2147" strokeWidth="2" />
    </>
  ),
};
