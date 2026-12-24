"use client";

import { useRef } from "react";

const FEATURES = [
  {
    h: "รวมบัญชีและงบดุล",
    p: "เพิ่มบัญชีเงินฝาก เงินสด สินทรัพย์ บัตรเครดิต และหนี้ ตั้งยอดเริ่มต้นเอง แล้วดูทรัพย์สินสุทธิรวม",
    viz: (
      <>
        <div className="row">
          <span>สินทรัพย์</span>
          <b>412,000 ฿</b>
        </div>
        <div className="track">
          <span style={{ width: "100%" }} />
        </div>
        <div className="row">
          <span>หนี้สิน</span>
          <b className="warn">96,650 ฿</b>
        </div>
        <div className="track">
          <span style={{ width: "23%", background: "var(--claret)" }} />
        </div>
        <div className="row">
          <span>ทรัพย์สินสุทธิ</span>
          <b className="good">315,350 ฿</b>
        </div>
      </>
    ),
  },
  {
    h: "บันทึกรายรับรายจ่าย",
    p: "กรอกเอง หรือถ่ายสลิปให้แอปอ่าน ตรวจแก้ก่อนบันทึกทุกครั้ง และดูงบกระแสเงินสดรายเดือน",
    viz: (
      <>
        <div className="slip">
          <i />
          <div>
            <b>โอนเงิน 1,250 ฿</b>
            <br />
            อ่านจากสลิป · ร้านอาหาร
          </div>
        </div>
        <div className="row">
          <span className="warn">สลิปนี้เคยบันทึกแล้ว</span>
          <b>ข้าม</b>
        </div>
      </>
    ),
  },
  {
    h: "ปฏิทินบิล",
    p: "บิลประจำ ค่าบัตร และค่างวด พร้อมวันครบกำหนด เตือนล่วงหน้า และติ๊กได้ว่าจ่ายแล้ว",
    viz: (
      <>
        <div className="days">
          <div className="paid">22</div>
          <div>23</div>
          <div className="due">24</div>
          <div>25</div>
          <div>26</div>
          <div className="due">27</div>
          <div>28</div>
        </div>
        <div className="row">
          <span>จ่ายแล้ว 5 · ค้าง 3</span>
          <b>4,890 ฿</b>
        </div>
      </>
    ),
  },
  {
    h: "แผนออมและใช้หนี้",
    p: "ตั้งเป้าและวันเป้าหมาย เทียบยอดจริงกับยอดที่ควรทำได้ ณ วันนี้ แล้วลองปรับยอดเพื่อดูวันถึงเป้าใหม่",
    viz: (
      <>
        <div className="row">
          <span>เที่ยวญี่ปุ่น · เป้า 60,000 ฿</span>
          <b>มีแล้ว 28,800 ฿</b>
        </div>
        <div className="track">
          <span style={{ width: "48%" }} />
          <span className="plan" style={{ width: "50%" }} />
        </div>
        <div className="row">
          <span>เส้นประ = ควรมี 30,000 ฿ วันนี้</span>
          <b>96%</b>
        </div>
      </>
    ),
  },
  {
    h: "แผนเกษียณ",
    p: "ใส่อายุเกษียณ เงินที่มี และค่าใช้จ่ายที่ต้องการ แอปประมาณการว่าพอไหม ต้องออมเพิ่มเดือนละเท่าไร",
    viz: (
      <>
        <div className="row">
          <span>เงินที่คาดว่าจะมี</span>
          <b>6.1 ล้าน</b>
        </div>
        <div className="track">
          <span style={{ width: "68%" }} />
        </div>
        <div className="row">
          <span>เงินที่ต้องใช้</span>
          <b>9.0 ล้าน</b>
        </div>
        <div className="row">
          <span>ออมเพิ่มเดือนละ</span>
          <b className="warn">4,700 ฿</b>
        </div>
      </>
    ),
  },
  {
    h: "หน้าสรุป 4 ตัวเลข",
    p: "เงินเหลือใช้ถึงวันเงินเข้า บิลค้างจ่าย เงินออมเทียบแผน และหนี้คงเหลือเทียบแผน ในหน้าเดียว",
    viz: (
      <>
        <div className="row">
          <span>เหลือใช้</span>
          <b>8,420 ฿</b>
        </div>
        <div className="row">
          <span>บิลค้างจ่าย</span>
          <b className="warn">3 รายการ</b>
        </div>
        <div className="row">
          <span>เงินออม</span>
          <b className="good">96% ของแผน</b>
        </div>
        <div className="row">
          <span>หนี้</span>
          <b className="good">เร็วกว่าแผน</b>
        </div>
      </>
    ),
  },
];

export function FeaturesSection() {
  const ref = useRef<HTMLDivElement>(null);
  const scrollBy = (dir: 1 | -1) => {
    const list = ref.current;
    const card = list?.querySelector("article");
    if (!list || !card) return;
    list.scrollBy({ left: dir * (card.clientWidth + 12), behavior: "smooth" });
  };

  return (
    <section className="band" id="features">
      <div className="wrap">
        <h2>หกอย่างที่ทำให้ตัวเลขบนหน้าแรกถูกต้อง</h2>
        <p className="lead" style={{ marginTop: 12 }}>
          ทุกตัวเลขบนหน้าสรุปคำนวณจากรายการจริงของคุณ แตะดูได้ว่ามาจากรายการไหน
        </p>
        <div
          className="feat"
          ref={ref}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") scrollBy(1);
            if (e.key === "ArrowLeft") scrollBy(-1);
          }}
        >
          {FEATURES.map((f) => (
            <article key={f.h}>
              <h3>{f.h}</h3>
              <p>{f.p}</p>
              <div className="viz">{f.viz}</div>
            </article>
          ))}
        </div>
        <div className="fnav">
          <button type="button" aria-label="ฟีเจอร์ก่อนหน้า" onClick={() => scrollBy(-1)}>
            ‹
          </button>
          <button type="button" aria-label="ฟีเจอร์ถัดไป" onClick={() => scrollBy(1)}>
            ›
          </button>
        </div>
      </div>
    </section>
  );
}
