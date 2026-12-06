import Link from "next/link";

export default function AdminNotFound() {
  return (
    <section className="adm-card">
      <h1>ไม่พบหน้านี้</h1>
      <p className="adm-note">ลิงก์อาจเก่า หรือรหัสในข้อมูลตัวอย่างไม่มีรายการนี้</p>
      <Link className="adm-btn primary" href="/admin">
        กลับแดชบอร์ด
      </Link>
    </section>
  );
}
