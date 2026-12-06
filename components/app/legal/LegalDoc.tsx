import Link from "next/link";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { LogoMark } from "@/components/landing/LogoMark";

type Doc = "privacy" | "terms";
const DOCS: Record<Doc, { updated: string; sec: { h: string; p: string }[] }> = {
  privacy: {
    updated: "นโยบายความเป็นส่วนตัว ปรับปรุงล่าสุด 1 ธ.ค. 2569",
    sec: [
      { h: "ข้อมูลที่เราเก็บ", p: "เบอร์โทรศัพท์หรือบัญชี Google / Apple ที่ใช้เข้าสู่ระบบ ชื่อ ชื่อเล่น วันเกิด รูปโปรไฟล์ หัวข้อข่าวที่คุณเลือก และประวัติการอ่าน" },
      { h: "เราใช้ข้อมูลอย่างไร", p: "ใช้เพื่อคัดข่าวตามหัวข้อของคุณ สร้างสรุปรายสัปดาห์และรายเดือน และปรับปรุงคุณภาพของบริการ เราไม่ขายข้อมูลส่วนบุคคลของคุณ" },
      { h: "แชทกับ AI", p: "คำถามที่คุณถาม AI เป็นข้อมูลส่วนตัว เห็นได้เฉพาะคุณ ลบได้ทุกเมื่อจากหน้าโปรไฟล์" },
      { h: "การโฆษณา", p: "ผู้ใช้แพ็กเกจฟรีจะเห็นโฆษณา คุณเลือกปิดโฆษณาที่ปรับตามความสนใจได้ในการตั้งค่า" },
      { h: "สิทธิของคุณตาม PDPA", p: "ขอดู แก้ไข ขอสำเนา หรือขอลบข้อมูลส่วนบุคคลได้ และถอนความยินยอมได้ทุกเมื่อ" },
      { h: "ระยะเวลาเก็บข้อมูล", p: "เก็บไว้ตลอดที่คุณใช้บริการ เมื่อลบบัญชี เราจะลบข้อมูลภายใน 30 วัน ยกเว้นที่กฎหมายกำหนดให้เก็บ" },
    ],
  },
  terms: {
    updated: "ข้อกำหนดการใช้งาน ปรับปรุงล่าสุด 1 ธ.ค. 2569",
    sec: [
      { h: "ไม่ใช่คำแนะนำการลงทุน", p: "เนื้อหาในแอปรวมถึงสรุปและการวิเคราะห์จาก AI มีไว้เพื่อให้ข้อมูลเท่านั้น ไม่ใช่คำแนะนำให้ซื้อหรือขายสินทรัพย์ใด ควรศึกษาเพิ่มเติมก่อนตัดสินใจ" },
      { h: "ความถูกต้องของ AI", p: "AI สรุปจากข่าวต้นฉบับ แต่อาจคลาดเคลื่อนได้ ทุกข่าวมีลิงก์ไปยังแหล่งที่มาเพื่อให้คุณตรวจสอบ" },
      { h: "ลิขสิทธิ์ข่าว", p: "ลิขสิทธิ์ข่าวเป็นของสำนักข่าวต้นทาง แอปแสดงเฉพาะสรุปและลิงก์ไปยังต้นฉบับ" },
      { h: "แพ็กเกจ Pro", p: "ทดลองใช้ฟรี 15 วัน หลังจากนั้น 99 บาทต่อเดือน หรือ 790 บาทต่อปี ต่ออายุอัตโนมัติ ยกเลิกได้ก่อนรอบบิลถัดไป" },
      { h: "บัญชีของคุณ", p: "หนึ่งบัญชีใช้ได้หนึ่งคน ห้ามนำเนื้อหาไปเผยแพร่ต่อเพื่อการค้า" },
      { h: "การเปลี่ยนแปลงข้อกำหนด", p: "หากมีการเปลี่ยนแปลงสำคัญ เราจะแจ้งในแอปก่อนมีผลบังคับใช้" },
    ],
  },
};
const card: React.CSSProperties = { borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" };

function Body({ doc }: { doc: Doc }) {
  const secs = DOCS[doc].sec.map((x, i) => ({ ...x, n: i + 1, id: `sec-${i + 1}` }));
  return (
    <>
      <nav className="fq-seg" aria-label="เอกสาร" style={{ marginBottom: 22 }}>
        {(
          [
            ["privacy", "นโยบายความเป็นส่วนตัว"],
            ["terms", "ข้อกำหนดการใช้งาน"],
          ] as const
        ).map(([k, t]) => (
          <Link key={k} href={`/legal/${k}`} className="fq-seg-btn" aria-current={doc === k ? "page" : undefined} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>
            {t}
          </Link>
        ))}
      </nav>
      <div className="fq-cols-toc">
        <nav aria-label="สารบัญ" className="fq-only-desktop" style={{ ...card, position: "sticky", top: 24, display: "flex", flexDirection: "column", gap: 4, padding: 16 }}>
          <b style={{ padding: "4px 8px 8px", fontSize: 13, color: "#6B768C" }}>สารบัญ</b>
          {secs.map((x) => (
            <a key={x.id} href={`#${x.id}`} className="fq-toc-link" style={{ display: "flex", gap: 10, padding: "9px 8px", borderRadius: 10, fontSize: 14, color: "#33405A", textDecoration: "none" }}>
              <span style={{ flex: "none", width: 22, color: "#233C78", fontWeight: 700 }}>{x.n}</span>
              {x.h}
            </a>
          ))}
        </nav>
        <article style={{ ...card, padding: "32px 36px" }}>
          {secs.map((x) => (
            <section key={x.id} id={x.id} style={{ padding: "18px 0", borderBottom: "1px solid rgba(15,27,51,.06)", scrollMarginTop: 24 }}>
              <h2 style={{ margin: "0 0 8px", fontSize: 19, fontWeight: 700 }}>
                <span style={{ color: "#233C78" }}>{x.n}.</span> {x.h}
              </h2>
              <p style={{ margin: 0, maxWidth: 680, fontSize: 16, lineHeight: 1.8, color: "#33405A" }}>{x.p}</p>
            </section>
          ))}
          <p id="contact" style={{ margin: "22px 0 0", padding: "14px 16px", borderRadius: 14, background: "rgba(232,123,53,.10)", fontSize: 14, lineHeight: 1.6, color: "#8A4113", scrollMarginTop: 24 }}>
            ร่างเอกสาร ต้องให้ฝ่ายกฎหมายตรวจก่อนเผยแพร่ ติดต่อเรื่องข้อมูลส่วนบุคคลได้ที่ [อีเมลติดต่อ]
          </p>
        </article>
      </div>
    </>
  );
}

/** Public page: inside the app shell when signed in, plain page otherwise (landing footer links here). */
export async function LegalDoc({ doc }: { doc: Doc }) {
  const session = await getSession();
  const header = <BackHeader href={session ? "/profile" : "/"} title="นโยบายและข้อกำหนด" lead={DOCS[doc].updated} />;
  if (session)
    return (
      <AppShell session={session} active="none" mobileSame>
        {header}
        <Body doc={doc} />
      </AppShell>
    );
  return (
    <div className="fq-page" style={{ minHeight: "100vh" }}>
      <div className="fq-wrap" style={{ maxWidth: 1120, margin: "0 auto", padding: "28px 32px 64px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <Link href="/" aria-label="FINQUETT หน้าแรก" style={{ display: "flex" }}>
            <LogoMark size={36} />
          </Link>
          <Link href="/login" className="fa-btn primary" style={{ height: 44 }}>เข้าสู่ระบบ</Link>
        </div>
        {header}
        <Body doc={doc} />
      </div>
    </div>
  );
}
