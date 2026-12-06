const TH_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];
const TH_MONTHS = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
export const TH_MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export { TH_MONTHS };

/** Mock mode pins "today" so the UI matches the sample data (latest round 5 Dec 2026, 18:00). With Supabase it is the real clock. */
const DEMO = new Date("2026-12-05T18:42:00+07:00");
export const DEMO_NOW = DEMO;
function now() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ? new Date() : DEMO;
}

/** Bangkok wall-clock parts regardless of server timezone. */
function bkk(d: Date) {
  return new Date(d.getTime() + 7 * 3600_000);
}

export function thaiLongDate(date: Date = now()) {
  const d = bkk(date);
  return `${TH_DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${TH_MONTHS[d.getUTCMonth()]}`;
}

export function greeting(d: Date = now()) {
  const h = bkk(d).getUTCHours();
  if (h < 12) return "สวัสดีตอนเช้า";
  if (h < 17) return "สวัสดีตอนบ่าย";
  if (h < 20) return "สวัสดีตอนเย็น";
  return "สวัสดีตอนค่ำ";
}

export function minutesAgoText(m: number) {
  if (m < 60) return `${m} นาทีที่แล้ว`;
  if (m < 60 * 24) return `${Math.floor(m / 60)} ชั่วโมงที่แล้ว`;
  return `${Math.floor(m / 1440)} วันที่แล้ว`;
}

export const IMPORTANCE_LABEL = { 1: "สำคัญน้อย", 2: "สำคัญปานกลาง", 3: "สำคัญมาก" } as const;
