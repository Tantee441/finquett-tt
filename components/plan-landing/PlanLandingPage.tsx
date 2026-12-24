import { DebtSimulator } from "@/components/plan-landing/DebtSimulator";
import { FeaturesSection } from "@/components/plan-landing/FeaturesSection";
import { HeroDemo } from "@/components/plan-landing/HeroDemo";
import { LoginButton, LoginDialog } from "@/components/plan-landing/LoginDialog";
import { LogoMark, LogoMarkOnLight } from "@/components/plan-landing/Logo";
import { PricingToggle } from "@/components/plan-landing/PricingToggle";
import { ReviewsMarquee } from "@/components/plan-landing/ReviewsMarquee";

/** FINQUETT — personal finance planner landing (pivot from the news-summary product). */
export function PlanLandingPage() {
  return (
    <div className="pl">
      <nav>
        <div className="wrap band" style={{ paddingBlock: 0 }}>
          <a className="logo" href="#pl-top">
            <LogoMark />
            <b>FINQUETT</b>
          </a>
          <div className="links">
            <a href="#features">ฟีเจอร์</a>
            <a href="#pricing">ราคา</a>
            <a href="#about">เกี่ยวกับเรา</a>
          </div>
          <div className="navcta">
            <LoginButton className="btn ghost sm" id="pl-login-btn">
              เข้าสู่ระบบ
            </LoginButton>
            <a className="btn sm" href="#pricing">
              เริ่มใช้งานฟรี
            </a>
          </div>
        </div>
      </nav>

      <HeroDemo />

      <section className="band quote">
        <div className="wrap">
          <blockquote>วางแผนวันนี้ เลือกได้มากกว่า ทุกเป้าหมายเริ่มจากรู้ว่าเงินของคุณอยู่ตรงไหน</blockquote>
          <div className="qgrid">
            <p>คุณไม่จำเป็นต้องเก่งเรื่องเงิน แค่ต้องรู้ว่าเงินของตัวเองอยู่ตรงไหน</p>
            <p>เงินเก็บก้อนเล็กในวันนี้ คือความใจเย็นก้อนใหญ่ในวันที่ชีวิตไม่เป็นใจ</p>
            <p>ความมั่นคงทางการเงินไม่ได้แปลว่ามีเงินมาก แต่แปลว่าไม่ต้องกังวลทุกครั้งที่ต้องจ่าย</p>
          </div>
        </div>
      </section>

      <FeaturesSection />

      <section className="band deep">
        <div className="wrap">
          <h2>จ่ายบัตรไม่ใช่รายจ่ายซ้ำ</h2>
          <p className="lead" style={{ marginTop: 12 }}>
            รูดบัตรซื้อของ แอปนับเป็นรายจ่ายครั้งเดียว ตอนจ่ายบัตรเป็นแค่การย้ายเงินไปลดหนี้ ยอดรายจ่ายของเดือนจึงไม่บวม และสลิปเดิมที่อัปโหลดซ้ำจะถูกจับได้
          </p>
          <div className="flow">
            <div>
              <b>รูดบัตรซื้อของ</b>
              <span className="amt">12,000 ฿</span>
              <span className="tag">นับเป็นรายจ่าย</span>
            </div>
            <div>
              <b>โอนจากบัญชีเงินเดือน ไปบัญชีออม</b>
              <span className="amt">5,000 ฿</span>
              <span className="tag no">ย้ายเงิน ไม่นับ</span>
            </div>
            <div>
              <b>จ่ายบัตรสิ้นรอบ</b>
              <span className="amt">12,000 ฿</span>
              <span className="tag no">ลดหนี้บัตร ไม่นับซ้ำ</span>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="simulate">
        <div className="wrap sim">
          <div>
            <h2>โปะเพิ่มนิดเดียว หนี้หมดเร็วขึ้นเป็นเดือน</h2>
            <p className="lead" style={{ marginTop: 12 }}>
              ลองเลื่อนดูได้เลย ในแอปจะใช้ยอดหนี้ อัตราดอกเบี้ย และยอดผ่อนจริงของคุณ แล้วบอกวันปลดหนี้ใหม่ทันที
            </p>
          </div>
          <DebtSimulator />
        </div>
      </section>

      <section className="band">
        <div className="wrap two">
          <article>
            <h3 style={{ fontSize: 24 }}>แผนเกษียณที่บอกสมมติฐานตรงๆ</h3>
            <p>ตัวเลขเกษียณขึ้นกับสมมติฐาน FINQUETT จึงแสดงทุกค่าที่ใช้ และให้คุณแก้เองได้ ผลลัพธ์เป็นการประมาณการ ไม่ใช่คำแนะนำการลงทุน</p>
            <ul className="assume">
              <li>
                <span>เงินเฟ้อ</span>
                <b>2% ต่อปี</b>
              </li>
              <li>
                <span>ผลตอบแทนก่อนเกษียณ</span>
                <b>5% ต่อปี</b>
              </li>
              <li>
                <span>ผลตอบแทนหลังเกษียณ</span>
                <b>3% ต่อปี</b>
              </li>
              <li>
                <span>ใช้เงินถึงอายุ</span>
                <b>85 ปี</b>
              </li>
              <li>
                <span>รายได้อื่นหลังเกษียณ</span>
                <b>บำนาญ ประกันสังคม</b>
              </li>
            </ul>
            <p className="note" style={{ marginTop: 0 }}>
              ค่าเริ่มต้นตัวอย่าง ปรับได้ในแอป
            </p>
          </article>
          <article>
            <h3 style={{ fontSize: 24 }}>ข้อมูลเป็นของคุณ</h3>
            <p>ใช้งานได้ครบในแอป และเลือกเชื่อม Google Sheets เพื่อเก็บสำเนาข้อมูลไว้ในไฟล์ของตัวเองได้</p>
            <ul className="checks">
              <li>ส่งรายการลง Google Sheets ของคุณเอง เปิดดูและทำกราฟต่อได้</li>
              <li>ล็อกแอปด้วย Face ID หรือรหัส PIN</li>
              <li>ไม่ขอรหัสเข้าแอปธนาคาร ไม่ดึงข้อมูลจากธนาคาร</li>
              <li>ส่งออกหรือลบข้อมูลทั้งหมดได้ทุกเมื่อ</li>
            </ul>
          </article>
        </div>
      </section>

      <ReviewsMarquee />

      <section className="band" id="pricing">
        <div className="wrap pricing">
          <h2>เริ่มฟรี อัปเกรดเมื่ออยากวางแผนหลายเรื่อง</h2>
          <PricingToggle />
        </div>
      </section>

      <section className="band" id="about">
        <div className="wrap about">
          <div>
            <h2>เกี่ยวกับเรา</h2>
            <p className="lead" style={{ marginTop: 12 }}>
              FINQUETT เริ่มจากแอปสรุปข่าวการเงินสำหรับคนไทย ให้ทุกคนตามทันเรื่องเงินได้ในไม่กี่นาที วันนี้เราขยายมาช่วยดูแลเงินของคุณเอง ด้วยแอปวางแผนการเงินส่วนบุคคลที่ใช้ง่ายพอจะทำได้จริงทุกเดือน
            </p>
          </div>
          <blockquote className="aq">แผนการเงินที่ดีที่สุด ไม่ใช่แผนที่ซับซ้อนที่สุด แต่เป็นแผนที่คุณทำได้จริงทุกเดือน</blockquote>
        </div>
      </section>

      <LoginDialog />

      <footer className="foot">
        <div className="wrap">
          <div className="ftop">
            <div>
              <p className="ftag">
                วางแผนวันนี้
                <br />
                เลือกได้มากกว่า
              </p>
              <p className="fsub">แอปวางแผนการเงินส่วนบุคคลจาก FINQUETT</p>
            </div>
            <div className="fcols">
              <div>
                <b>แอป</b>
                <a href="#features">ฟีเจอร์ทั้งหมด</a>
                <a href="#simulate">ลองจำลองเงินโปะหนี้</a>
                <a href="#pricing">ราคา</a>
              </div>
              <div>
                <b>วางแผน</b>
                <a href="#features">ปฏิทินบิล</a>
                <a href="#features">แผนออมและใช้หนี้</a>
                <a href="#features">แผนเกษียณ</a>
              </div>
              <div>
                <b>เริ่มต้น</b>
                <a href="#about">เกี่ยวกับเรา</a>
                <a href="#pricing">เริ่มใช้ฟรี</a>
                <a href="#pricing">ทดลอง Pro</a>
                <a href="#pl-top">กลับขึ้นด้านบน</a>
              </div>
            </div>
          </div>
          <div className="fbig" role="img" aria-label="FINQUETT">
            <LogoMarkOnLight />
            <span className="fword">
              FINQUET<em>T</em>
            </span>
          </div>
          <div className="fbot">
            <span>© 2569 FINQUETT</span>
            <LoginButton className="flogin">เข้าสู่ระบบ</LoginButton>
            <span>iOS และ Android · เร็วๆ นี้</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
