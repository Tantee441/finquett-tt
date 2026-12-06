import Link from "next/link";
import Image from "next/image";
import { contentFor, LOGIN_HREF } from "@/lib/content";
import { CountUp } from "./CountUp";
import { PushNotification } from "./PushNotification";
import { PhoneStatusBar, HomeIndicator, BrowserBar } from "./DeviceChrome";
import { getLang, getT } from "@/lib/lang-server";

export async function Hero() {
  const lang = await getLang();
  const t = await getT();
  const { badge, stats } = contentFor(lang).hero;
  return (
    <section className="lp-in lp-hero" style={{ position: "relative" }}>
      <div>
        <span
          className="lp-a"
          style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 32, padding: "0 14px", borderRadius: 999, background: "rgba(232,123,53,.14)", color: "#B4561A", fontSize: 14, fontWeight: 700, marginBottom: 20 }}
        >
          {badge}
        </span>
        <h1 className="lp-h1">
          <span className="lp-a lp-d1 lp-nowrap">{t("แพลตฟอร์มข่าวการเงิน", "The finance news app")}</span>
          <br />
          <span className="lp-a lp-d2 lp-nowrap">{t("น้องใหม่ที่ต้องมี", "you'll want")}</span>
          <span className="lp-a lp-d3 lp-nowrap" style={{ color: "#E87B35" }}>
            {t("ติดเครื่อง", " on every device")}
          </span>
        </h1>
        <p className="lp-lead lp-a lp-d4" style={{ marginBottom: 30 }}>
          {t("คัดข่าวการเงินจากทั่วโลก สรุปให้อ่านง่าย บอกว่าข่าวไหนสำคัญ และแนบลิงก์ต้นฉบับทุกข่าว อ่านจบใน 3 นาที", "Finance news from around the world, summarised simply, labelled by importance and linked to every original story. Done in 3 minutes.")}
        </p>
        <div className="lp-a lp-d5" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <Link href={LOGIN_HREF} className="lp-btn primary" data-cta="hero">
            {t("เริ่มใช้ฟรี", "Start free")}
          </Link>
          <a href="#pricing" className="lp-btn ghost">
            {t("ดูราคา", "See pricing")}
          </a>
        </div>
        <p className="lp-a lp-d5" style={{ margin: "0 0 34px", fontSize: 14, color: "#6B768C" }}>
          {t("ฟรีตลอดไป ไม่ต้องผูกบัตร", "Free forever, no card needed")}
        </p>
        <div className="lp-a lp-d6" style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
          {stats.map((s) => (
            <span key={s.label} className="lp-stat">
              <b>
                <CountUp to={s.value} suffix={s.suffix ?? ""} min={s.value <= 3 ? 1 : 0} />
              </b>
              <span>{s.label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="lp-shot">
        <div className="lp-shot-desk">
          <BrowserBar />
          <Image
            src="/landing/hero-desktop.png"
            alt={t("FINQUETT บนเดสก์ท็อป: หน้าแรกพร้อม Daily Brief และข่าวรอบ 18:00", "FINQUETT on desktop: home with the Daily Brief and the 18:00 round")}
            width={1425}
            height={900}
            priority
            sizes="600px"
            style={{ display: "block", width: "100%", height: "auto" }}
          />
        </div>
        <div className="lp-phone">
          <PhoneStatusBar />
          <Image src="/landing/hero-phone.png" alt={t("FINQUETT บนมือถือ: หน้าแรก", "FINQUETT on mobile: home")} width={390} height={844} priority sizes="230px" style={{ height: "auto" }} />
          <PushNotification variant="a" title={t("ข่าวรอบ 18:00 มาแล้ว", "Your 18:00 round is here")} body={t("15 ข่าว สำคัญมาก 2 ข่าว", "15 stories, 2 high importance")} now={t("ตอนนี้", "now")} />
          <PushNotification variant="b" title={t("ข่าวสำคัญมาก", "High-importance story")} body={t("Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม", "Fed signals no rush to cut rates further")} now={t("ตอนนี้", "now")} hot />
          <HomeIndicator />
        </div>
      </div>
    </section>
  );
}
