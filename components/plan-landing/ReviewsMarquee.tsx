type Review = { quote: string; who: string; sub: string };

const LEFT: Review[] = [
  { quote: "ก่อนเงินเดือนออกเคยต้องยืมเพื่อนทุกเดือน พอเห็นว่าใช้ได้วันละเท่าไร ก็คุมได้เองตั้งแต่ต้นเดือน", who: "ชื่อผู้ใช้", sub: "พนักงานออฟฟิศ, 27 ปี" },
  { quote: "ชอบปฏิทินบิลที่สุด เตือนก่อนครบกำหนด เลยไม่โดนค่าปรับบัตรเครดิตอีก", who: "ชื่อผู้ใช้", sub: "ฟรีแลนซ์กราฟิก, 31 ปี" },
  { quote: "ถ่ายสลิปแล้วแอปอ่านให้ ไม่ต้องนั่งพิมพ์เอง แถมรู้ทันทีถ้าอัปโหลดสลิปเดิมซ้ำ", who: "ชื่อผู้ใช้", sub: "เจ้าของร้านออนไลน์, 34 ปี" },
  { quote: "ลองเลื่อนเงินโปะหนี้ดู เพิ่มเดือนละพันเดียว หนี้บัตรหมดเร็วขึ้นหลายเดือน เลยตั้งใจโปะจริงจัง", who: "ชื่อผู้ใช้", sub: "พยาบาล, 29 ปี" },
  { quote: "เมื่อก่อนจดในชีต พอโอนเงินระหว่างบัญชีก็นับรายจ่ายซ้ำตลอด แอปนี้แยกให้เอง ตัวเลขตรงขึ้นเยอะ", who: "ชื่อผู้ใช้", sub: "วิศวกร, 33 ปี" },
];

const RIGHT: Review[] = [
  { quote: "ตั้งเป้าเที่ยวญี่ปุ่นไว้ แอปบอกว่าตอนนี้ช้ากว่าแผนแค่ไหน เห็นแล้วอยากเก็บต่อ", who: "ชื่อผู้ใช้", sub: "ครู, 26 ปี" },
  { quote: "แผนเกษียณบอกสมมติฐานชัด ปรับเงินเฟ้อกับผลตอบแทนเองได้ ไม่รู้สึกว่าโดนขายของ", who: "ชื่อผู้ใช้", sub: "ผู้จัดการฝ่ายขาย, 41 ปี" },
  { quote: "เงินเข้าหลายก้อนไม่ตรงวัน ตั้งวันเงินเข้าเองได้ ตัวเลขเหลือใช้เลยใช้ได้จริง", who: "ชื่อผู้ใช้", sub: "ไรเดอร์ส่งอาหาร, 30 ปี" },
  { quote: "ส่งข้อมูลลง Google Sheets ของตัวเองได้ เอาไปทำกราฟต่อกับแฟนเวลาคุยเรื่องเงิน", who: "ชื่อผู้ใช้", sub: "นักการตลาด, 28 ปี" },
  { quote: "เปิดแอปตอนเช้าแค่สิบวินาที รู้เลยว่าวันนี้ใช้ได้เท่าไร ไม่ต้องลุ้นสิ้นเดือนอีก", who: "ชื่อผู้ใช้", sub: "พนักงานธนาคาร, 35 ปี" },
];

function Card({ r, hidden }: { r: Review; hidden?: boolean }) {
  return (
    <figure className="rv" aria-hidden={hidden || undefined}>
      <span className="tag">ตัวอย่าง</span>
      <blockquote>{r.quote}</blockquote>
      <figcaption>
        <i aria-hidden="true">{r.who[0]}</i>
        <span>
          <b>{r.who}</b>
          <small>{r.sub}</small>
        </span>
      </figcaption>
    </figure>
  );
}

function Belt({ reviews, dir }: { reviews: Review[]; dir: "left" | "right" }) {
  return (
    <div className={`mq${dir === "right" ? " right" : ""}`}>
      <div className="belt">
        {reviews.map((r, i) => (
          <Card key={`a-${i}`} r={r} />
        ))}
        {reviews.map((r, i) => (
          <Card key={`b-${i}`} r={r} hidden />
        ))}
      </div>
    </div>
  );
}

export function ReviewsMarquee() {
  return (
    <section className="band" id="reviews">
      <div className="wrap">
        <h2 style={{ textAlign: "center" }}>เสียงจากคนที่วางแผนเงินกับ FINQUETT</h2>
        <div className="rvs">
          <Belt reviews={LEFT} dir="left" />
          <Belt reviews={RIGHT} dir="right" />
        </div>
      </div>
    </section>
  );
}
