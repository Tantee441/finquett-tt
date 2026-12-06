import Link from "next/link";
import Image from "next/image";
import { content, LOGIN_HREF } from "@/lib/content";
import { CountUp } from "./CountUp";
import { PushNotification } from "./PushNotification";
import { PhoneStatusBar, HomeIndicator, BrowserBar } from "./DeviceChrome";

export function Hero() {
  const { badge, stats } = content.hero;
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
          <span className="lp-a lp-d1 lp-nowrap">แพลตฟอร์มข่าวการเงิน</span>
          <br />
          <span className="lp-a lp-d2 lp-nowrap">น้องใหม่ที่ต้องมี</span>
          <span className="lp-a lp-d3 lp-nowrap" style={{ color: "#E87B35" }}>
            ติดเครื่อง
          </span>
        </h1>
        <p className="lp-lead lp-a lp-d4" style={{ marginBottom: 30 }}>
          AI คัดข่าวการเงินจากแหล่งข่าวทั่วโลก สรุปเป็นภาษาไทยหัวข้อละไม่เกิน 5 ข่าวต่อรอบ บอกว่าข่าวไหนสำคัญ และแนบลิงก์ต้นฉบับทุกข่าว อ่านจบใน 3 นาที
        </p>
        <div className="lp-a lp-d5" style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
          <Link href={LOGIN_HREF} className="lp-btn primary" data-cta="hero">
            เริ่มใช้ฟรี
          </Link>
          <a href="#pricing" className="lp-btn ghost">
            ดูราคา
          </a>
        </div>
        <p className="lp-a lp-d5" style={{ margin: "0 0 34px", fontSize: 14, color: "#6B768C" }}>
          ฟรีตลอดไป ไม่ต้องผูกบัตร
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
            alt="FINQUETT บนเดสก์ท็อป: หน้าแรกพร้อม Daily Brief และข่าวรอบ 18:00"
            width={1425}
            height={900}
            priority
            sizes="600px"
            style={{ display: "block", width: "100%", height: "auto" }}
          />
        </div>
        <div className="lp-phone">
          <PhoneStatusBar />
          <Image src="/landing/hero-phone.png" alt="FINQUETT บนมือถือ: หน้าแรก" width={390} height={844} priority sizes="230px" style={{ height: "auto" }} />
          <PushNotification variant="a" title="ข่าวรอบ 18:00 มาแล้ว" body="15 ข่าว สำคัญมาก 2 ข่าว" />
          <PushNotification variant="b" title="ข่าวสำคัญมาก" body="Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม" hot />
          <HomeIndicator />
        </div>
      </div>
    </section>
  );
}
