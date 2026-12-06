import { contentFor } from "@/lib/content";
import { getLang, getT } from "@/lib/lang-server";

/** "Lots of news in, five out" animation. Headlines are sample data. */
export async function NewsFunnel() {
  const t = await getT();
  const rows = contentFor(await getLang()).funnelHeadlines;
  const OUT = [
    { cls: "hot", label: t("สำคัญมาก", "High"), title: t("Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม", "Fed signals no rush to cut rates further") },
    { cls: "mid", label: t("ปานกลาง", "Medium"), title: t("ธนาคารพาณิชย์ทยอยลด MLR", "Commercial banks start cutting MLR") },
    { cls: "low", label: t("สำคัญน้อย", "Low"), title: t("ราคาทองในประเทศปรับขึ้น 200 บาท", "Local gold price rises 200 baht") },
  ];
  return (
    <div className="lp-funnel" role="img" aria-label={t("ภาพเคลื่อนไหว: ข่าวการเงินจำนวนมากไหลผ่าน FINQUETT AI แล้วเหลือข่าวสำคัญหัวข้อละไม่เกิน 5 ข่าว", "Animation: a flood of finance news passes through FINQUETT AI and only up to 5 key stories per topic come out")}>
      <div className="lp-fl-head">
        <span>{t("ข่าวการเงินวันนี้", "Finance news today")}</span>
        <b>{t("1,240 ข่าว", "1,240 stories")}</b>
      </div>
      <div className="lp-fl-flood">
        <div className="lp-fl-track">
          {[0, 1].map((set) => (
            <div className="lp-fl-set" key={set}>
              {rows.map((r) => (
                <span className="lp-fl-row" key={r.source + r.title}>
                  <i>{r.source}</i>
                  {r.title}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="lp-fl-gate">
        <span className="lp-fl-dot" />
        <span className="lp-fl-dot" />
        <span className="lp-fl-dot" />
        <b>{t("FINQUETT คัดเหลือหัวข้อละ 5 ข่าว", "FINQUETT keeps 5 per topic")}</b>
      </div>
      <div className="lp-fl-out">
        {OUT.map((o) => (
          <div className="lp-fl-card" key={o.title}>
            <span className={`lp-fl-imp ${o.cls}`}>{o.label}</span>
            <b>{o.title}</b>
          </div>
        ))}
      </div>
    </div>
  );
}
