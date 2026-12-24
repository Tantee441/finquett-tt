import { BILLS, DAYS, GOAL, SALARY, dateOf, dstr, fmt, type DayState } from "./finance-demo";

const NAVY = "#233C78";
const ORANGE = "#E87B35";
const INK = "#0F1B33";
const MUTE = "#5B6476";
const SOFT = "#F3F6FB";
const RED = "#C2412D";
const FONT = '"Outfit","Noto Sans Thai",sans-serif';
const BODY = '"Inter","Noto Sans Thai",sans-serif';

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function tx(g: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, weight = 600, font = BODY, align: CanvasTextAlign = "left") {
  g.font = `${weight} ${size}px ${font}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.fillText(s, x, y);
}

/** Phone screen: the app's own home / summary page. */
export function drawScreen(g: CanvasRenderingContext2D, d: number, days: DayState[]) {
  const s = days[d];
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 600, 1240);
  tx(g, "9:41", 44, 64, 30, INK, 700);
  tx(g, "สวัสดี มายด์", 44, 150, 34, MUTE, 500);
  tx(g, `${dstr(d)} ${dateOf(d).getFullYear() + 543}`, 556, 150, 30, MUTE, 500, BODY, "right");
  rr(g, 32, 186, 536, 330, 40, NAVY);
  tx(g, `เหลือใช้ถึงวันเงินเข้า (${dstr(DAYS)})`, 66, 252, 30, "#C9D4EC", 500);
  tx(g, `${fmt(Math.max(0, s.free))} ฿`, 66, 352, 86, "#FFFFFF", 800, FONT);
  tx(g, s.left ? `ใช้ได้วันละ ${fmt(Math.max(0, s.perDay))} บาท · อีก ${s.left} วัน` : "พรุ่งนี้เงินเดือนเข้า", 66, 412, 30, "#E3E9F5", 500);
  rr(g, 66, 452, 468, 16, 8, "rgba(255,255,255,.22)");
  rr(g, 66, 452, Math.max(20, (468 * (d + 1)) / DAYS), 16, 8, ORANGE);
  rr(g, 32, 540, 262, 190, 30, SOFT);
  rr(g, 306, 540, 262, 190, 30, SOFT);
  tx(g, "บิลค้างจ่าย", 58, 592, 28, MUTE, 500);
  tx(g, `${s.due.length} รายการ`, 58, 652, 46, s.due.length ? RED : NAVY, 800, FONT);
  tx(g, `รวม ${fmt(s.upcoming)} ฿`, 58, 700, 28, INK, 600);
  tx(g, "เงินออมเทียบแผน", 332, 592, 28, MUTE, 500);
  tx(g, `${Math.round((s.save / GOAL) * 100)}%`, 332, 652, 46, NAVY, 800, FONT);
  tx(g, "ตามแผน", 332, 700, 28, "#2F7D57", 700);
  rr(g, 32, 754, 536, 130, 30, SOFT);
  tx(g, "หนี้คงเหลือ", 58, 806, 28, MUTE, 500);
  tx(g, `${fmt(s.debt)} ฿`, 58, 860, 44, INK, 800, FONT);
  tx(g, d >= 3 ? "ผ่อนงวดนี้แล้ว" : `ครบกำหนด ${dstr(3)}`, 542, 846, 28, d >= 3 ? "#2F7D57" : ORANGE, 700, BODY, "right");
  const nx = s.due[0];
  rr(g, 32, 908, 536, 130, 30, nx ? "#FDEBDD" : SOFT);
  tx(g, nx ? `บิลถัดไป · ${dstr(nx.d)}` : "จ่ายบิลครบแล้วรอบนี้", 58, 960, 28, MUTE, 500);
  if (nx) tx(g, `${nx.n} ${fmt(nx.a)} ฿`, 58, 1012, 36, INK, 700);
  g.fillStyle = "#DCE3EF";
  g.fillRect(32, 1092, 536, 2);
  ["สรุป", "รายการ", "บิล", "แผน"].forEach((t, i) => tx(g, t, 100 + i * 134, 1160, 28, i ? MUTE : NAVY, i ? 500 : 800, BODY, "center"));
}

/** Bill calendar card: 30-day grid, orange = due, navy = already paid. */
export function drawCal(g: CanvasRenderingContext2D, d: number) {
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 520, 420);
  tx(g, "ปฏิทินบิล", 36, 62, 36, INK, 800, FONT);
  tx(g, "25 พ.ย. – 24 ธ.ค.", 484, 60, 24, MUTE, 500, BODY, "right");
  for (let i = 0; i < DAYS; i++) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const x = 36 + col * 45;
    const y = 96 + row * 92;
    const b = BILLS.find((e) => e.d === i);
    const fill = b ? (b.d <= d ? NAVY : ORANGE) : i <= d ? "#E3E9F5" : SOFT;
    rr(g, x, y, 38, 76, 10, fill);
    tx(g, String(dateOf(i).getDate()), x + 19, y + 46, 22, b ? "#FFFFFF" : MUTE, 700, BODY, "center");
    if (i === d) {
      g.strokeStyle = ORANGE;
      g.lineWidth = 4;
      g.strokeRect(x - 4, y - 4, 46, 84);
    }
  }
  rr(g, 36, 384 - 14, 14, 14, 4, NAVY);
  tx(g, "จ่ายแล้ว", 58, 384, 22, MUTE, 500);
  rr(g, 170, 384 - 14, 14, 14, 4, ORANGE);
  tx(g, "รอจ่าย", 192, 384, 22, MUTE, 500);
}

/** Savings goal card: donut progress toward a 60,000 baht trip goal. */
export function drawGoal(g: CanvasRenderingContext2D, d: number, days: DayState[]) {
  const s = days[d];
  const p = s.save / GOAL;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 520, 340);
  tx(g, "เป้าออม", 36, 62, 36, INK, 800, FONT);
  tx(g, "เที่ยวญี่ปุ่น", 36, 100, 26, MUTE, 500);
  g.lineWidth = 26;
  g.lineCap = "round";
  g.strokeStyle = "#E3E9F5";
  g.beginPath();
  g.arc(390, 196, 92, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = ORANGE;
  g.beginPath();
  g.arc(390, 196, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  g.stroke();
  tx(g, `${Math.round(p * 100)}%`, 390, 210, 40, INK, 800, FONT, "center");
  tx(g, `${fmt(s.save)} ฿`, 36, 200, 44, NAVY, 800, FONT);
  tx(g, `จาก ${fmt(GOAL)} ฿`, 36, 244, 26, MUTE, 500);
  tx(g, "ออมอัตโนมัติ 5,000 ฿ ทุกวันเงินเข้า", 36, 306, 22, MUTE, 500);
}

/** Debt payoff card: personal loan balance bar. */
export function drawLoan(g: CanvasRenderingContext2D, d: number, days: DayState[]) {
  const s = days[d];
  const p = 1 - s.debt / 120000;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 520, 340);
  tx(g, "แผนปลดหนี้", 36, 62, 36, INK, 800, FONT);
  tx(g, "สินเชื่อส่วนบุคคล", 36, 100, 26, MUTE, 500);
  tx(g, `${fmt(s.debt)} ฿`, 36, 178, 48, INK, 800, FONT);
  rr(g, 36, 206, 448, 26, 13, "#E3E9F5");
  rr(g, 36, 206, 448 * p, 26, 13, NAVY);
  tx(g, `จ่ายแล้ว ${Math.round(p * 100)}%`, 36, 274, 24, MUTE, 600);
  tx(g, d >= 3 ? "งวดนี้จ่ายแล้ว" : `งวดถัดไป ${dstr(3)}`, 484, 274, 24, d >= 3 ? "#2F7D57" : ORANGE, 700, BODY, "right");
  tx(g, "ผ่อนงวดละ 4,000 ฿", 36, 312, 22, MUTE, 500);
}

/** Salary-in card. */
export function drawPay(g: CanvasRenderingContext2D) {
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 520, 240);
  rr(g, 36, 40, 64, 64, 18, "#FDEBDD");
  tx(g, "฿", 68, 88, 38, ORANGE, 800, FONT, "center");
  tx(g, "เงินเดือนเข้า", 120, 70, 28, MUTE, 500);
  tx(g, `${dstr(0)} · บัญชีเงินเดือน`, 120, 104, 22, MUTE, 500);
  tx(g, `+${fmt(SALARY)} ฿`, 36, 186, 56, "#2F7D57", 800, FONT);
}
