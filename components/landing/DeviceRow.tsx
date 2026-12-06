import Link from "next/link";
import { LOGIN_HREF } from "@/lib/content";

/* eslint-disable @next/next/no-img-element */
export function DeviceRow() {
  return (
    <section id="platforms" className="lp-sec" style={{ background: "linear-gradient(180deg, #FFFFFF, #F3F6FB)" }}>
      <div className="lp-in" style={{ textAlign: "center" }}>
        <h2 className="lp-h2">ใช้ได้ทุกที่ ทั้ง iOS, Android และ Desktop</h2>
        <p className="lp-lead" style={{ margin: "0 auto 36px" }}>
          บัญชีเดียวใช้ได้ทุกเครื่อง ข่าวที่บันทึกและหัวข้อที่เลือกตามไปด้วย
        </p>
        <div className="lp-devices">
          <img className="lp-dev-tab" src="/landing/tablet.png" alt="FINQUETT บนแท็บเล็ต" width={819} height={1100} loading="lazy" />
          <img className="lp-dev-desk" src="/landing/hero-desktop.png" alt="FINQUETT บนคอมพิวเตอร์" width={1425} height={900} loading="lazy" />
          <img className="lp-dev-phone" src="/landing/hero-phone.png" alt="FINQUETT บนมือถือ" width={390} height={844} loading="lazy" />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginTop: 40 }}>
          {/* TODO(before launch): replace with official Apple / Google badge files + real store links */}
          <span className="lp-store" role="img" aria-label="Download on the App Store (เร็วๆ นี้)">
            <span className="lp-store-logo">LOGO</span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.2 }}>
              <span style={{ fontSize: 11 }}>Download on the</span>
              <b style={{ fontSize: 17 }}>App Store</b>
            </span>
          </span>
          <span className="lp-store" role="img" aria-label="Get it on Google Play (เร็วๆ นี้)">
            <span className="lp-store-logo">LOGO</span>
            <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.2 }}>
              <span style={{ fontSize: 11 }}>GET IT ON</span>
              <b style={{ fontSize: 17 }}>Google Play</b>
            </span>
          </span>
          <Link href={LOGIN_HREF} className="lp-btn dark" style={{ height: 56 }}>
            เปิดบนเว็บ
          </Link>
        </div>
      </div>
    </section>
  );
}
