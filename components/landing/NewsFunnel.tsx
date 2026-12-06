import { content } from "@/lib/content";

const OUT = [
  { cls: "hot", label: "สำคัญมาก", title: "Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม" },
  { cls: "mid", label: "ปานกลาง", title: "ธนาคารพาณิชย์ทยอยลด MLR" },
  { cls: "low", label: "สำคัญน้อย", title: "ราคาทองในประเทศปรับขึ้น 200 บาท" },
];

/** "Lots of news in, five out" animation. Headlines are sample data. */
export function NewsFunnel() {
  const rows = content.funnelHeadlines;
  return (
    <div className="lp-funnel" role="img" aria-label="ภาพเคลื่อนไหว: ข่าวการเงินจำนวนมากไหลผ่าน FINQUETT AI แล้วเหลือข่าวสำคัญหัวข้อละไม่เกิน 5 ข่าว">
      <div className="lp-fl-head">
        <span>ข่าวการเงินวันนี้</span>
        <b>1,240 ข่าว</b>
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
        <b>FINQUETT AI คัดเหลือหัวข้อละ 5 ข่าว</b>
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
