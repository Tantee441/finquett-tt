import type { Lang } from "./i18n";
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

const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const EN_MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Short month name in the given language. */
export function monthShort(m: number, lang: Lang = "th") {
  return (lang === "en" ? EN_MONTHS_SHORT : TH_MONTHS_SHORT)[m];
}

export function thaiLongDate(date: Date = now(), lang: Lang = "th") {
  const d = bkk(date);
  if (lang === "en") return `${EN_DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${EN_MONTHS[d.getUTCMonth()]}`;
  return `${TH_DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${TH_MONTHS[d.getUTCMonth()]}`;
}

export function greeting(d: Date = now(), lang: Lang = "th") {
  const h = bkk(d).getUTCHours();
  const en = lang === "en";
  if (h < 12) return en ? "Good morning" : "สวัสดีตอนเช้า";
  if (h < 17) return en ? "Good afternoon" : "สวัสดีตอนบ่าย";
  if (h < 20) return en ? "Good evening" : "สวัสดีตอนเย็น";
  return en ? "Good evening" : "สวัสดีตอนค่ำ";
}

export function minutesAgoText(m: number, lang: Lang = "th") {
  if (lang === "en") {
    if (m < 60) return `${m} min ago`;
    if (m < 60 * 24) return `${Math.floor(m / 60)} h ago`;
    return `${Math.floor(m / 1440)} d ago`;
  }
  if (m < 60) return `${m} นาทีที่แล้ว`;
  if (m < 60 * 24) return `${Math.floor(m / 60)} ชั่วโมงที่แล้ว`;
  return `${Math.floor(m / 1440)} วันที่แล้ว`;
}

export const IMPORTANCE_LABEL = { 1: "สำคัญน้อย", 2: "สำคัญปานกลาง", 3: "สำคัญมาก" } as const;
export const IMPORTANCE_LABEL_EN = { 1: "Low", 2: "Medium", 3: "High" } as const;

/** Sample/legacy source labels are stored in Thai ("ภาษาอังกฤษ, 42 นาทีที่แล้ว", "4 ธ.ค."); render them in English for en. */
export function localizeMeta(meta: string, lang: Lang) {
  if (lang !== "en") return meta;
  let s = meta
    .replace("เอกสารทางการ", "Official document")
    .replace("ภาษาอังกฤษ", "English")
    .replace("ภาษาไทย", "Thai")
    .replace("ทองคำ", "Gold")
    .replace(/(\d+) นาทีที่แล้ว/, "$1 min ago")
    .replace(/(\d+) ชม\.ที่แล้ว/, "$1 h ago");
  TH_MONTHS_SHORT.forEach((m, i) => (s = s.replace(m, EN_MONTHS_SHORT[i])));
  return s;
}
