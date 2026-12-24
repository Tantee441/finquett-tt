"use client";

import { useState } from "react";

export function PricingToggle() {
  const [yearly, setYearly] = useState(false);

  return (
    <>
      <div className="toggle" role="group" aria-label="รอบการชำระ">
        <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>
          รายเดือน
        </button>
        <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>
          รายปี ประหยัด 17%
        </button>
      </div>
      <div className="plans">
        <div className="plan">
          <h3>ฟรี</h3>
          <div className="price">
            0 <small>บาท</small>
          </div>
          <p className="sub">ฟรีตลอดไป</p>
          <ul className="checks">
            <li>บัญชี บิล และรายการ ไม่จำกัด</li>
            <li>อ่านสลิป และกันสลิปซ้ำ</li>
            <li>ปฏิทินบิลและแจ้งเตือนวันครบกำหนด</li>
            <li>ติดตามแผนออมหรือแผนหนี้ 1 แผน</li>
          </ul>
          <a className="btn ghost" href="#pl-top">
            เริ่มใช้ฟรี
          </a>
        </div>
        <div className="plan pro">
          <h3>Pro</h3>
          <div className="price">
            {yearly ? "590" : "59"} <small>{yearly ? "บาท / ปี" : "บาท / เดือน"}</small>
          </div>
          <p className="sub">{yearly ? "เฉลี่ยเดือนละ 49 บาท" : "หรือ 590 บาทต่อปี"}</p>
          <ul className="checks">
            <li>ทุกอย่างในแผนฟรี</li>
            <li>หลายแผนพร้อมกัน ทั้งออม หนี้ และเกษียณ</li>
            <li>จำลองทางเลือก เทียบหลายแบบก่อนตัดสินใจ</li>
            <li>เตือนล่วงหน้าเมื่อคาดว่าเงินจะไม่พอจ่ายบิล</li>
          </ul>
          <a className="btn" href="#pl-top">
            ทดลอง Pro
          </a>
        </div>
      </div>
    </>
  );
}
