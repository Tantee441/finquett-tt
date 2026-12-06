import { LogoMark } from "@/components/landing/LogoMark";

/** Phone-only logo hero above the login sheet (design/source/PLogin). Hidden at 700px and up. */
export function MAuthHero() {
  return (
    <div className="fq-am-hero" role="img" aria-label="FINQUETT, Think beyond finance">
      <LogoMark size={64} />
      <span aria-hidden="true" style={{ fontFamily: "var(--font-display)", fontSize: 42, fontWeight: 700, lineHeight: 1, letterSpacing: ".01em", color: "#233C78" }}>
        FINQUE<span style={{ color: "#E87B35" }}>TT</span>
      </span>
      <span aria-hidden="true" style={{ fontFamily: "var(--font-display)", fontSize: 11, fontWeight: 600, letterSpacing: ".32em", color: "#233C78" }}>THINK BEYOND FINANCE</span>
    </div>
  );
}
