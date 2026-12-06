import { NewsFunnel } from "./NewsFunnel";

const POINTS = ["ข่าวการเงินออกมาวันละหลายร้อยชิ้น ไล่อ่านไม่ทัน", "ข่าวสำคัญจำนวนมากเป็นภาษาอังกฤษ", "ไม่รู้ว่าข่าวไหนกระทบเงินในกระเป๋าเราจริง"];

export function Problem() {
  return (
    <section className="lp-sec" style={{ background: "#FFFFFF" }}>
      <div className="lp-in lp-grid2">
        <NewsFunnel />
        <div>
          <h2 className="lp-h2">
            <span className="lp-nowrap">ข่าวการเงินเยอะ</span> <span className="lp-nowrap">แต่เวลาเรามีน้อย</span>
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
            <b style={{ color: "#233C78" }}>FINQUETT</b> คัดให้เหลือหัวข้อละไม่เกิน 5 ข่าวต่อรอบ สรุปเป็นภาษาไทย และติดป้ายความสำคัญให้ทุกข่าว
          </p>
        </div>
      </div>
    </section>
  );
}
