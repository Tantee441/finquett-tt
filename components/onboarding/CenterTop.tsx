import Link from "next/link";
import { LogoMark } from "@/components/landing/LogoMark";
import { getT } from "@/lib/lang-server";

export async function CenterTop({ skip }: { skip: string }) {
  const t = await getT();
  return (
    <div style={{ position: "absolute", top: 28, left: 40, right: 40, display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 1 }}>
      <span className="fq-ct-logo" style={{ display: "flex", alignItems: "center", gap: 10, color: "#233C78" }}>
        <LogoMark size={36} />
        <b style={{ fontFamily: "var(--font-display)", fontSize: 20 }}>
          FINQUE<span style={{ color: "#E87B35" }}>TT</span>
        </b>
      </span>
      <Link href={skip} className="fa-btn text">{t("ข้าม", "Skip")}</Link>
    </div>
  );
}
