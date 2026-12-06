"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/components/LangProvider";

/** Animated logo (DSplash): bars draw in, wordmark slides, tagline tracks in. Replays every 4.2s. */
export function Splash() {
  const t = useT();
  const [k, setK] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setK((x) => x + 1), 4200);
    return () => clearInterval(t);
  }, []);
  return (
    <Link href="/login" aria-label={t(t("เปิดแอป FINQUETT", "Open FINQUETT"), "Open FINQUETT")} className="fq-splash">
      <span key={k} role="img" aria-label="FINQUETT, Think beyond finance" style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <svg width="104" height="87" viewBox="0 0 120 100" aria-hidden="true">
          <rect className="fq-a fq-down" style={{ animationDelay: "0s" }} x="10" y="10" width="16" height="80" rx="8" fill="#FFFFFF" />
          <rect className="fq-a fq-right" style={{ animationDelay: ".22s" }} x="10" y="10" width="48" height="16" rx="8" fill="#FFFFFF" />
          <rect className="fq-a fq-right" style={{ animationDelay: ".32s" }} x="10" y="38" width="36" height="14" rx="7" fill="#FFFFFF" />
          <rect className="fq-a fq-up" style={{ animationDelay: ".48s" }} x="31" y="74" width="10" height="16" rx="5" fill="#FFFFFF" />
          <rect className="fq-a fq-up" style={{ animationDelay: ".6s" }} x="45" y="62" width="10" height="28" rx="5" fill="#FFFFFF" />
          <rect className="fq-a fq-up" style={{ animationDelay: ".72s" }} x="59" y="50" width="10" height="40" rx="5" fill="#FFFFFF" />
          <rect className="fq-a fq-mid" style={{ animationDelay: ".7s" }} x="62" y="10" width="50" height="16" rx="8" fill="#E87B35" />
          <rect className="fq-a fq-down" style={{ animationDelay: ".8s" }} x="79" y="10" width="16" height="80" rx="8" fill="#E87B35" />
          <circle className="fq-a fq-pop" style={{ animationDelay: ".92s" }} cx="64" cy="38" r="5" fill="#E87B35" />
        </svg>
        <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="fq-word" style={{ fontFamily: "var(--font-display)", fontSize: 38, fontWeight: 700, lineHeight: 0.9, color: "#FFFFFF" }}>
            FINQUE<span style={{ color: "#E87B35" }}>TT</span>
          </span>
          <span className="fq-tag" style={{ fontFamily: "var(--font-display)", fontSize: 9.5, fontWeight: 600, letterSpacing: ".32em", whiteSpace: "nowrap", color: "#FFFFFF" }}>THINK BEYOND FINANCE</span>
        </span>
      </span>
    </Link>
  );
}
