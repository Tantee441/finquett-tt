import Link from "next/link";
import { Check } from "lucide-react";
import { contentFor, LOGIN_HREF, PAYWALL_HREF } from "@/lib/content";
import type { T } from "@/lib/i18n";
import { getLang, getT } from "@/lib/lang-server";

function Cell({ v, pro, t }: { v: boolean | string; pro?: boolean; t: T }) {
  if (v === true)
    return (
      <span role="img" aria-label={t("มี", "Included")} style={{ color: pro ? "#E87B35" : "#233C78", display: "inline-flex" }}>
        <Check size={18} strokeWidth={2.4} aria-hidden="true" />
      </span>
    );
  if (v === false)
    return (
      <span role="img" aria-label={t("ไม่มี", "Not included")} style={{ color: "#B7C0CF", fontSize: 18 }}>
        –
      </span>
    );
  return <>{v}</>;
}

export async function PricingTable() {
  const t = await getT();
  const content = contentFor(await getLang());
  return (
    <section id="pricing" className="lp-sec" style={{ background: "#FFFFFF" }}>
      <div className="lp-in" style={{ maxWidth: 1000 }}>
        <h2 className="lp-h2" style={{ textAlign: "center" }}>
          {t("เริ่มฟรี อัปเกรดเมื่อพร้อม", "Start free, upgrade when you're ready")}
        </h2>
        <p className="lp-lead" style={{ margin: "0 auto 40px", textAlign: "center" }}>
          {t("ทดลอง Pro ฟรี 15 วัน ยกเลิกก่อนครบกำหนดไม่เสียเงิน", "Try Pro free for 15 days. Cancel before it ends and pay nothing.")}
        </p>
        <div className="lp-card" style={{ overflow: "hidden", borderRadius: 28 }}>
          <table className="lp-table">
            <caption className="sr-only-cap">{t("เปรียบเทียบแพ็กเกจ Free forever และ Pro", "Compare Free forever and Pro")}</caption>
            <thead>
              <tr>
                <th scope="col" className="lp-t-feat">
                  <span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "#0F1B33" }}>{t("เปรียบเทียบแพ็กเกจ", "Compare plans")}</span>
                </th>
                <th scope="col" className="lp-t-plan">
                  <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <b style={{ fontFamily: "var(--font-display)", fontSize: 20 }}>Free forever</b>
                    <span>
                      <b className="lp-t-price" style={{ fontFamily: "var(--font-display)", fontSize: 34, fontVariantNumeric: "tabular-nums" }}>0</b>{" "}
                      <span style={{ fontSize: 14, color: "#5B6476" }}>{t("บาท", "THB")}</span>
                    </span>
                    <span style={{ fontSize: 13, color: "#6B768C", fontWeight: 400 }}>{t("ฟรีตลอดไป", "Free forever")}</span>
                    <Link href={LOGIN_HREF} className="lp-btn ghost" style={{ height: 44, padding: "0 18px", fontSize: 14, marginTop: 6 }} data-cta="pricing">
                      {t("เริ่มใช้ฟรี", "Start free")}
                    </Link>
                  </span>
                </th>
                <th scope="col" className="lp-t-plan lp-t-pro">
                  <span style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <b style={{ fontFamily: "var(--font-display)", fontSize: 20 }}>Pro</b>
                      <span style={{ height: 22, padding: "0 8px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 11, fontWeight: 700, lineHeight: "22px", whiteSpace: "nowrap" }}>{t("ทดลองฟรี 15 วัน", "15-day free trial")}</span>
                    </span>
                    <span>
                      <b className="lp-t-price" style={{ fontFamily: "var(--font-display)", fontSize: 34, fontVariantNumeric: "tabular-nums" }}>99</b>{" "}
                      <span style={{ fontSize: 14, color: "#C4CEE3" }}>{t("บาท/เดือน", "THB/month")}</span>
                    </span>
                    <span style={{ fontSize: 13, color: "#C4CEE3", fontWeight: 400 }}>{t("หรือ 790 บาท/ปี (ประหยัด 33%)", "or 790 THB/year (save 33%)")}</span>
                    <Link href={PAYWALL_HREF} className="lp-btn primary" style={{ height: 44, padding: "0 18px", fontSize: 14, marginTop: 6, boxShadow: "none" }} data-cta="pricing-pro">
                      {t("เริ่มทดลองฟรี", "Start free trial")}
                    </Link>
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {content.pricingRows.map((r) => (
                <tr key={r.feature}>
                  <th scope="row" className="lp-t-feat">
                    {r.feature}
                  </th>
                  <td className="lp-t-plan">
                    <Cell v={r.free} t={t} />
                  </td>
                  <td className="lp-t-plan lp-t-pro-cell">
                    <Cell v={r.pro} pro t={t} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lp-only-m" style={{ marginTop: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Link href={PAYWALL_HREF} className="lp-btn primary">
              {t("เริ่มทดลอง Pro ฟรี 15 วัน", "Start your 15-day free Pro trial")}
            </Link>
            <Link href={LOGIN_HREF} className="lp-btn ghost">
              {t("เริ่มใช้ฟรี", "Start free")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
