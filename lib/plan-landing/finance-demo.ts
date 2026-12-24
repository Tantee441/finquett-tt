/** Demo numbers for the landing hero: one fake monthly cycle used only to illustrate the product. */
export const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

export const DAYS = 30;
export const SALARY = 35000;
export const GOAL = 60000;
export const DEBT0 = 88300;
const START = new Date(2026, 10, 25);

type Event = { d: number; k: "salary" | "save" | "bill" | "debt"; a: number; n: string };

export const EVENTS: Event[] = [
  { d: 0, k: "salary", a: 35000, n: "เงินเดือนเข้า" },
  { d: 0, k: "save", a: 5000, n: "ออมอัตโนมัติ" },
  { d: 1, k: "bill", a: 8500, n: "ค่าเช่าห้อง" },
  { d: 3, k: "debt", a: 4000, n: "ค่างวดสินเชื่อ" },
  { d: 10, k: "bill", a: 1600, n: "ค่าไฟและค่าน้ำ" },
  { d: 12, k: "bill", a: 599, n: "ค่าเน็ตและมือถือ" },
  { d: 20, k: "bill", a: 2350, n: "ค่าบัตรเครดิต" },
  { d: 27, k: "bill", a: 1200, n: "ค่าประกันสุขภาพ" },
];

export const BILLS = EVENTS.filter((e) => e.k === "bill" || e.k === "debt");

export const dateOf = (d: number) => new Date(START.getFullYear(), START.getMonth(), START.getDate() + d);
export const dstr = (d: number) => {
  const x = dateOf(d);
  return `${x.getDate()} ${TH_MONTHS[x.getMonth()]}`;
};
const daily = (d: number) => {
  const w = dateOf(d).getDay();
  return w === 0 || w === 6 ? 560 : 340;
};

export type DayState = {
  bal: number;
  save: number;
  debt: number;
  free: number;
  perDay: number;
  left: number;
  due: Event[];
  upcoming: number;
};

/** One entry per day of the 30-day cycle, in order. */
export function buildDays(): DayState[] {
  const days: DayState[] = [];
  let bal = 1200,
    save = 23800,
    debt = DEBT0;
  for (let d = 0; d < DAYS; d++) {
    for (const e of EVENTS.filter((x) => x.d === d)) {
      if (e.k === "salary") bal += e.a;
      else {
        bal -= e.a;
        if (e.k === "save") save += e.a;
        if (e.k === "debt") debt -= e.a;
      }
    }
    bal -= daily(d);
    const due = BILLS.filter((e) => e.d > d);
    const upcoming = due.reduce((s, e) => s + e.a, 0);
    const left = DAYS - 1 - d;
    days.push({ bal, save, debt, free: bal - upcoming, perDay: left ? (bal - upcoming) / left : bal, left, due, upcoming });
  }
  return days;
}

export const fmt = (n: number) => Math.round(n).toLocaleString("th-TH");
export const baht = (n: number) => `${fmt(n)} \u0e3f`;

export function notifyFor(d: number, days: DayState[]): string {
  const s = days[d];
  const ev = EVENTS.filter((e) => e.d === d);
  const tomorrow = BILLS.find((e) => e.d === d + 1);
  if (ev.length) {
    return ev
      .map((e) => (e.k === "salary" ? `เงินเดือนเข้า +${fmt(e.a)} บาท` : e.k === "save" ? `ออมอัตโนมัติ ${fmt(e.a)} บาท เข้าเป้าเที่ยวญี่ปุ่นแล้ว` : `บันทึกการจ่าย${e.n} ${fmt(e.a)} บาท แล้ว`))
      .join(" · ");
  }
  if (tomorrow) return `พรุ่งนี้ครบกำหนด${tomorrow.n} ${fmt(tomorrow.a)} บาท`;
  if (s.perDay < 400 && s.left) return `Pro: ใช้ได้วันละ ${fmt(s.perDay)} บาท ลองลดรายจ่ายสักนิดให้ถึงวันเงินเข้า`;
  return s.left ? `วันนี้ใช้ได้อีก ${fmt(s.perDay)} บาท ยังเป็นไปตามแผน` : "พรุ่งนี้เงินเดือนเข้า รอบนี้ผ่านไปตามแผน";
}

/** Debt payoff simulator (card cash-advance example): reducing-balance monthly interest. */
export function payoff(debt: number, rateMonthly: number, pay: number) {
  let b = debt,
    n = 0,
    interest = 0;
  while (b > 0 && n < 600) {
    const i = b * rateMonthly;
    interest += i;
    b = b + i - pay;
    n++;
  }
  return { n, interest };
}

export function spanMonths(n: number): string {
  const y = Math.floor(n / 12);
  const m = n % 12;
  return [y ? `${y} ปี` : "", m ? `${m} เดือน` : ""].filter(Boolean).join(" ") || "0 เดือน";
}

export function whenMonths(n: number): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  return `${TH_MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`;
}
