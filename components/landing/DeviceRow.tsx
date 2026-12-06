import Link from "next/link";
import { LOGIN_HREF } from "@/lib/content";
import { getLang, getT } from "@/lib/lang-server";

/* eslint-disable @next/next/no-img-element */
export async function DeviceRow() {
  const t = await getT();
  return (
    <section id="platforms" className="lp-sec" style={{ background: "linear-gradient(180deg, #FFFFFF, #F3F6FB)" }}>
      <div className="lp-in" style={{ textAlign: "center" }}>
        <h2 className="lp-h2">{t("ใช้ได้ทุกที่ ทั้ง iOS, Android และ Desktop", "Use it anywhere: iOS, Android and desktop")}</h2>
        <p className="lp-lead" style={{ margin: "0 auto 36px" }}>
          {t("บัญชีเดียวใช้ได้ทุกเครื่อง ข่าวที่บันทึกและหัวข้อที่เลือกตามไปด้วย", "One account on every device, with your saved stories and topics")}
        </p>
        <div className="lp-devices">
          <img className="lp-dev-tab" src="/landing/tablet.png" alt={t("FINQUETT บนแท็บเล็ต", "FINQUETT on tablet")} width={819} height={1100} loading="lazy" />
          <img className="lp-dev-desk" src="/landing/hero-desktop.png" alt={t("FINQUETT บนคอมพิวเตอร์", "FINQUETT on computer")} width={1425} height={900} loading="lazy" />
          <img className="lp-dev-phone" src="/landing/hero-phone.png" alt={t("FINQUETT บนมือถือ", "FINQUETT on mobile")} width={390} height={844} loading="lazy" />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 40 }}>
          {/* TODO(before launch): wrap each badge in a link to the real store listing */}
          <img className="lp-store-badge" src="/brand/store/app-store-badge.png" alt={t("Download on the App Store (เร็วๆ นี้)", "Download on the App Store (coming soon)")} width={499} height={168} loading="lazy" />
          <img className="lp-store-badge" src="/brand/store/google-play-badge.png" alt={t("Get it on Google Play (เร็วๆ นี้)", "Get it on Google Play (coming soon)")} width={478} height={142} loading="lazy" />
          <Link href={LOGIN_HREF} className="lp-btn dark" style={{ height: 56 }}>
            {t("เปิดบนเว็บ", "Open on the web")}
          </Link>
        </div>
      </div>
    </section>
  );
}
