import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { LogoMark } from "@/components/landing/LogoMark";

/** Header of the stand-alone payment pages (design/source/DCheckout, DPayQR, DPaySuccess). */
export function CoTop({ back, label, secure = true }: { back?: string; label?: string; secure?: boolean }) {
  const logo = (
    <span style={{ display: "flex", alignItems: "center", gap: 10, color: "#233C78" }}>
      <LogoMark size={28} />
      <b style={{ fontFamily: "var(--font-display)", fontSize: 19 }}>
        FINQUE<span style={{ color: "#E87B35" }}>TT</span>
      </b>
    </span>
  );
  if (!back) return <header className="fq-co-top" style={{ justifyContent: "center" }}>{logo}</header>;
  return (
    <header className="fq-co-top">
      <Link href={back} aria-label={label} style={{ flex: "1 1 0", display: "flex", alignItems: "center", gap: 10, minHeight: 44, color: "#233C78", textDecoration: "none", fontWeight: 600 }}>
        <ArrowLeft size={20} strokeWidth={2} aria-hidden="true" />
        <span className="fq-co-backtx">{label}</span>
      </Link>
      {logo}
      <span style={{ flex: "1 1 0", display: "flex", justifyContent: "flex-end" }}>
        {secure && (
          <span className="fq-co-secure" title="ชำระเงินอย่างปลอดภัยผ่าน Stripe">
            <Lock size={15} strokeWidth={2} aria-hidden="true" />
            <span>ชำระเงินอย่างปลอดภัยผ่าน Stripe</span>
          </span>
        )}
      </span>
    </header>
  );
}

export function CoPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="fq-co-page">
      <div className="fq-glow-a" aria-hidden="true" />
      <div className="fq-glow-b" aria-hidden="true" />
      {children}
    </div>
  );
}

export function CrownTile({ size = 52, radius = 16, icon = 26 }: { size?: number; radius?: number; icon?: number }) {
  return (
    <span aria-hidden="true" style={{ flex: "none", width: size, height: size, borderRadius: radius, background: "linear-gradient(150deg, #233C78, #0B1A38)", color: "#FFB27F", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 24px rgba(35,60,120,.25)" }}>
      <svg width={icon} height={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
      </svg>
    </span>
  );
}
