import Link from "next/link";
import { getT } from "@/lib/lang-server";

const card = { position: "relative", flex: "none", width: "min(330px, calc(100vw - 60px))", height: 148, boxSizing: "border-box", padding: "18px 20px", borderRadius: 26, overflow: "hidden", display: "flex", flexDirection: "column", textDecoration: "none" } as const;
const pill = { height: 24, padding: "0 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, lineHeight: "24px" } as const;

/** Swipeable Weekly / Monthly Wrap banners (PHome). */
export async function MWrapCards() {
  const t = await getT();
  return (
    <section aria-label="Finance Wrap" style={{ position: "relative", marginTop: 6 }}>
      <div className="fq-hscroll">
        <Link href="/wrap/weekly" style={{ ...card, color: "#FFFFFF", background: "linear-gradient(120deg, #3459B0 0%, #233C78 50%, #0B1A38 100%)", boxShadow: "0 14px 30px rgba(35,60,120,.26)" }}>
          <span aria-hidden="true" style={{ position: "absolute", top: -40, right: -36, width: 150, height: 150, borderRadius: 999, background: "#E87B35" }} />
          <span aria-hidden="true" style={{ position: "absolute", bottom: -54, right: 56, width: 120, height: 120, borderRadius: 999, border: "2px solid rgba(255,255,255,.22)" }} />
          <b aria-hidden="true" style={{ position: "absolute", top: 18, right: 22, fontFamily: "var(--font-display)", fontSize: 44, lineHeight: 1, color: "#0B1A38" }}>128</b>
          <span aria-hidden="true" style={{ position: "absolute", top: 66, right: 22, fontSize: 11, fontWeight: 700, color: "#0B1A38" }}>{t("ข่าว", "stories")}</span>
          <span style={{ position: "relative", display: "flex", gap: 6 }}>
            <span style={{ ...pill, background: "rgba(255,255,255,.16)" }}>Weekly Wrap</span>
            <span style={{ ...pill, padding: "0 9px", fontSize: 11, background: "rgba(232,123,53,.28)", color: "#FFC9A3" }}>Pro</span>
          </span>
          <b style={{ position: "relative", marginTop: 10, fontFamily: "var(--font-display)", fontSize: 21, lineHeight: 1.25 }}>{t("สัปดาห์นี้ในโลกการเงิน", "This week in finance")}</b>
          <span style={{ flex: 1 }} />
          <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: "#C4CEE3" }}>{t("30 พ.ย. – 6 ธ.ค.", "30 Nov – 6 Dec")}</span>
            <span style={{ height: 32, padding: "0 14px", borderRadius: 999, background: "#FFFFFF", color: "#233C78", fontSize: 13, fontWeight: 700, lineHeight: "32px" }}>{t("เปิดดู", "Open")}</span>
          </span>
        </Link>
        <Link href="/wrap/monthly" style={{ ...card, color: "#0B1A38", background: "linear-gradient(120deg, #F6A86F 0%, #E87B35 55%, #C9621F 100%)", boxShadow: "0 14px 30px rgba(232,123,53,.26)" }}>
          <span aria-hidden="true" style={{ position: "absolute", top: -40, right: -36, width: 150, height: 150, borderRadius: 999, background: "#233C78" }} />
          <b aria-hidden="true" style={{ position: "absolute", top: 18, right: 26, fontFamily: "var(--font-display)", fontSize: 44, lineHeight: 1, color: "#FFFFFF" }}>5</b>
          <span aria-hidden="true" style={{ position: "absolute", top: 66, right: 18, fontSize: 11, fontWeight: 700, color: "#FFFFFF" }}>{t("เรื่องเด่น", "top stories")}</span>
          <span style={{ position: "relative", display: "flex", gap: 6 }}>
            <span style={{ ...pill, background: "rgba(11,26,56,.12)" }}>Monthly Wrap</span>
            <span style={{ ...pill, padding: "0 9px", fontSize: 11, background: "rgba(11,26,56,.12)" }}>Pro</span>
          </span>
          <b style={{ position: "relative", marginTop: 10, fontFamily: "var(--font-display)", fontSize: 21, lineHeight: 1.25 }}>{t("พฤศจิกายน เดือนแห่งดอกเบี้ย", "November, the month of rates")}</b>
          <span style={{ flex: 1 }} />
          <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 13, color: "rgba(11,26,56,.75)" }}>{t("1 – 30 พ.ย.", "1 – 30 Nov")}</span>
            <span style={{ height: 32, padding: "0 14px", borderRadius: 999, background: "#0B1A38", color: "#FFFFFF", fontSize: 13, fontWeight: 700, lineHeight: "32px" }}>{t("เปิดดู", "Open")}</span>
          </span>
        </Link>
        <span aria-hidden="true" style={{ flex: "none", width: 6 }} />
      </div>
    </section>
  );
}
