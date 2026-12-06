import { NewsFunnel } from "./NewsFunnel";
import { getLang, getT } from "@/lib/lang-server";

export async function Problem() {
  const t = await getT();
  const POINTS = [
    t("ข่าวการเงินออกมาวันละหลายร้อยชิ้น ไล่อ่านไม่ทัน", "Hundreds of finance stories come out every day, too many to keep up with"),
    t("ข่าวสำคัญจำนวนมากเป็นภาษาอังกฤษ", "Important news is scattered across many outlets and languages"),
    t("ไม่รู้ว่าข่าวไหนกระทบเงินในกระเป๋าเราจริง", "It is hard to tell which stories actually affect your money"),
  ];
  return (
    <section className="lp-sec" style={{ background: "#FFFFFF" }}>
      <div className="lp-in lp-grid2">
        <NewsFunnel />
        <div>
          <h2 className="lp-h2">
            <span className="lp-nowrap">{t("ข่าวการเงินเยอะ", "So much finance news,")}</span> <span className="lp-nowrap">{t("แต่เวลาเรามีน้อย", "so little time")}</span>
          </h2>
          <ul style={{ listStyle: "none", margin: "22px 0 26px", padding: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            {POINTS.map((p) => (
              <li key={p} style={{ display: "flex", gap: 14, fontSize: 17, lineHeight: 1.6 }}>
                <span className="lp-bullet" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <p style={{ margin: 0, padding: "18px 20px", borderRadius: 20, background: "rgba(35,60,120,.06)", fontSize: 17, lineHeight: 1.7 }}>
            <b style={{ color: "#233C78" }}>FINQUETT</b> {t("คัดให้เหลือหัวข้อละไม่เกิน 5 ข่าวต่อรอบ สรุปเป็นภาษาไทย และติดป้ายความสำคัญให้ทุกข่าว", "narrows it down to 5 stories per topic per round, summarises them in Thai or English, and labels every story by importance.")}
          </p>
        </div>
      </div>
    </section>
  );
}
