import Link from "next/link";
import { CookieSettingsLink } from "@/components/consent/CookieSettingsLink";
import { POLICIES } from "@/lib/policy-catalog";

export function Footer() {
  return (
    <footer className="lp-foot">
      <div className="lp-in" style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 320 }}>
          <b style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "#FFFFFF" }}>
            FINQUE<span style={{ color: "#E87B35" }}>TT</span>
          </b>
          <span style={{ fontSize: 14, lineHeight: 1.6 }}>Think Beyond Finance. ข่าวการเงินสรุปด้วย AI เพื่อให้ข้อมูลเท่านั้น ไม่ใช่คำแนะนำการลงทุน</span>
        </div>
        <nav aria-label="ลิงก์ท้ายหน้า" style={{ display: "flex", flexWrap: "wrap", gap: 40, fontSize: 14 }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <b style={{ color: "#FFFFFF" }}>ผลิตภัณฑ์</b>
            <Link href="/#features">ฟีเจอร์</Link>
            <Link href="/#pricing">ราคา</Link>
            <Link href="/#faq">คำถามที่พบบ่อย</Link>
          </span>
          <nav aria-label="นโยบาย" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <b style={{ color: "#FFFFFF" }}>นโยบาย</b>
            {POLICIES.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <CookieSettingsLink />
          </nav>
          <span style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <b style={{ color: "#FFFFFF" }}>ติดต่อ</b>
            {/* TODO(before launch): real email + Facebook / LINE OA */}
            <span>[อีเมลติดต่อ]</span>
            <span>[Facebook / LINE OA]</span>
          </span>
        </nav>
      </div>
      <p className="lp-in" style={{ marginTop: 36, marginBottom: 0, fontSize: 13, color: "#8D9AB3" }}>
        © {new Date().getFullYear()} FINQUETT
      </p>
    </footer>
  );
}
