// Mock snapshot for the backoffice. Pages only talk to lib/admin/queries.ts.
// Replace this module with Supabase queries; keep the types in ./types.ts.
import topicsRaw from "@/data/topics.json";
import { bkkDateKey, bkkMonthKey, satang } from "./format";
import type {
  AdminNewsItem,
  AdminSnapshot,
  AdminTopic,
  AdminUser,
  AiCostRow,
  AiFeedback,
  Announcement,
  AuditEvent,
  Channel,
  DailyPoint,
  Kpis,
  Member,
  MemberAiUsage,
  NewsCategory,
  NewsSource,
  NewsStatus,
  OtherCost,
  Payment,
  PaymentMethod,
  Plan,
  Publication,
  Subscription,
  Ticket,
} from "./types";

export const ADMIN_NOW_ISO = "2026-12-06T09:30:00.000+07:00";
const NOW = Date.parse(ADMIN_NOW_ISO);
const DAY = 86400000;

const GROUP_META: { id: string; th: string; description: string; slots: string[]; requireReview: boolean }[] = [
  { id: "banking", th: "ธนาคารและระบบการเงิน", description: "ดอกเบี้ย สภาพคล่อง และระบบชำระเงิน", slots: ["07:00", "18:00"], requireReview: false },
  { id: "credit", th: "สินเชื่อและการระดมทุน", description: "สินเชื่อ หนี้ และการระดมทุนของบริษัท", slots: ["12:00", "18:00"], requireReview: false },
  { id: "markets", th: "ตลาดทุนและการลงทุน", description: "หุ้น ตราสารหนี้ กองทุน และสินทรัพย์ดิจิทัล", slots: ["07:00", "12:00", "18:00"], requireReview: false },
  { id: "trade", th: "การเงินระหว่างประเทศและการค้า", description: "ค่าเงิน การค้า และการเงินข้ามประเทศ", slots: ["07:00", "18:00"], requireReview: false },
  { id: "corporate", th: "การเงินธุรกิจ", description: "บัญชี ภาษี และการควบรวมกิจการ", slots: ["12:00", "18:00"], requireReview: false },
  { id: "insurance", th: "ประกันภัยและความเสี่ยง", description: "ข้อยกเว้น: เปิดบังคับตรวจก่อนเข้าสล็อต", slots: ["18:00"], requireReview: true },
  { id: "personal", th: "การเงินส่วนบุคคล", description: "การออม สินเชื่อครัวเรือน และกองทุนสำรองเลี้ยงชีพ", slots: ["07:00", "18:00"], requireReview: false },
  { id: "economy", th: "เศรษฐกิจและกฎระเบียบ", description: "เศรษฐกิจมหภาค นโยบายการเงิน และกฎเกณฑ์", slots: ["07:00", "12:00", "18:00"], requireReview: false },
];

const PEOPLE: [string, string, string, string][] = [
  ["สมชาย", "วงศ์สุวรรณ", "ชาย", "somchai"],
  ["ปิยธิดา", "เจริญสุข", "ปิย", "piyatida"],
  ["ณัฐพล", "ศรีสวัสดิ์", "นัท", "nattapon"],
  ["อรุณี", "มั่นคง", "นี", "arunee"],
  ["กิตติพงศ์", "ทองดี", "กิต", "kittipong"],
  ["วรรณา", "พิมพ์ใจ", "วรรณ", "wanna"],
  ["ธนกร", "ตั้งตรง", "กร", "thanakorn"],
  ["มณีรัตน์", "ชัยวัฒน์", "มณี", "maneerat"],
  ["ศิริพร", "แก้วมณี", "ศิริ", "siriporn"],
  ["ภาคภูมิ", "บุญมา", "ภูมิ", "pakpoom"],
  ["ชลธิชา", "รุ่งเรือง", "ชล", "chonticha"],
  ["อนุชา", "เลิศนภา", "อนุ", "anucha"],
  ["พิมพ์มาดา", "สาระผล", "มาดา", "pimnada"],
  ["ธีรภัทร", "คงคา", "ธี", "teerapat"],
  ["นภา", "อินทรสุข", "นภา", "napa"],
  ["วรเมธ", "ศักดิ์ดา", "เมธ", "worameth"],
  ["กมลชนก", "พิพัฒน์", "กมล", "kamonchanok"],
  ["สุทธิชัย", "มงคล", "สุท", "sutthichai"],
  ["อรทัย", "วิริยะ", "อร", "orathai"],
  ["ปกรณ์", "แสงอรุณ", "ปอ", "pakorn"],
  ["จิราพร", "หงษ์ทอง", "จิ๋ว", "jiraporn"],
  ["ธนวัฒน์", "ประเสริฐ", "วัฒน์", "thanawat"],
  ["ศุภกาญจน์", "เจียมใจ", "แก๊ป", "supakan"],
  ["ปฏิภาณ", "โอภาส", "ปัน", "patiphan"],
];

const MEMBER_COUNT = 280;
const NOTES: Record<number, string> = {
  8: "แจ้งว่าถูกตัดเงินซ้ำ รอเทียบกับใบเสร็จ FQ-2611-1044",
  14: "ระงับชั่วคราว เพราะสมัครหลายบัญชีด้วยเบอร์เดียวกัน",
  22: "บัตรถูกปฏิเสธตอนต่ออายุ ระบบจะลองตัดอีกครั้งพรุ่งนี้",
};

function flag(i: number) {
  const pro = i % 5 === 2;
  const trial = pro && i % 29 === 2;
  const suspended = i % 47 === 14;
  const yearly = pro && !trial && i % 8 === 6;
  const churned = !pro && i % 41 === 4;
  return { pro, trial, suspended, yearly, churned };
}

function isoDays(daysAgo: number, hh: number, mm: number) {
  const key = bkkDateKey(new Date(NOW - daysAgo * DAY).toISOString());
  return new Date(`${key}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+07:00`).toISOString();
}
function isoHours(hours: number) {
  return new Date(NOW - hours * 3600000).toISOString();
}
function phone(i: number) {
  const digits = `08${String(10000000 + ((i * 137263) % 90000000)).slice(0, 8)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}
function signupDays(i: number) {
  const f = flag(i);
  if (i < 3) return 0;
  if (i < 12) return i - 2;
  if (f.trial) return 3 + (i % 5);
  if (f.pro && i % 3 === 2) return 700 + (i % 40);
  if (f.pro) return 24 + (i % 80);
  if (f.churned) return 70 + (i % 40);
  return (i * 3) % 140;
}

const ALL_TOPICS = topicsRaw.flatMap((g) => g.topics);

function topicsFor(i: number, pro: boolean) {
  const n = pro ? 4 + (i % 3) : 3;
  const out: string[] = [];
  for (let k = 0; k < n; k++) out.push(ALL_TOPICS[(i * 5 + k * 7) % ALL_TOPICS.length]);
  return [...new Set(out)];
}

function buildMembers() {
  const members: Member[] = [];
  const subscriptions: Subscription[] = [];
  const payments: Payment[] = [];
  let paySeq = 2400;

  for (let i = 0; i < MEMBER_COUNT; i++) {
    const [first, last, nick, slug] = PEOPLE[i % PEOPLE.length];
    const id = `m${String(i + 1).padStart(3, "0")}`;
    const { pro, churned, trial, suspended, yearly } = flag(i);
    const days = signupDays(i);
    const signupAt = days === 0 ? isoHours(1.2 + (i % 3) * 0.7) : isoDays(days, 8 + (i % 6), (i * 7) % 60);
    let lastActiveAt = isoHours(i % 3 === 0 ? (i * 3) % 16 : i % 3 === 1 ? 36 + (i % 18) * 20 : 24 * (8 + (i % 28)));
    if (Date.parse(lastActiveAt) < Date.parse(signupAt)) lastActiveAt = signupAt;
    const cycle = pro ? (yearly ? "yearly" : "monthly") : null;
    const amount = cycle === "yearly" ? 790 : 99;
    let renewalAt: string | null = null;
    let trialEndsAt: string | null = null;
    if (pro && trial) {
      trialEndsAt = new Date(Date.parse(signupAt) + 15 * DAY).toISOString();
      renewalAt = trialEndsAt;
    } else if (pro && !suspended) {
      renewalAt = isoDays(-(12 + (i % 14)), 9, 0);
    }
    const platforms = ["ios", "android", "web"] as const;
    const platform = i % 20 < 9 ? "ios" : i % 20 < 16 ? "android" : "web";
    members.push({
      id,
      name: `${first} ${last}`,
      nickname: nick,
      email: `${slug}.${i + 1}@example.com`,
      phone: phone(i),
      plan: pro ? "pro" : "free",
      status: suspended ? "suspended" : "active",
      signupAt,
      lastActiveAt,
      platform: platforms.includes(platform) ? platform : "ios",
      topics: topicsFor(i, pro),
      billingCycle: cycle,
      renewalAt,
      trialEndsAt,
      notes: NOTES[i] ?? "",
    });

    if (pro) {
      subscriptions.push({
        id: `sub_${id}`,
        memberId: id,
        plan: "pro",
        cycle: cycle!,
        status: suspended ? "past_due" : trial ? "trial" : "active",
        amount: trial ? 99 : amount,
        startedAt: signupAt,
        endedAt: null,
        renewalAt,
      });
    }
    if (churned) {
      const endedAt = isoDays(8 + (i % 6), 15, 10);
      subscriptions.push({
        id: `sub_${id}_old`,
        memberId: id,
        plan: "pro",
        cycle: "monthly",
        status: "cancelled",
        amount: 99,
        startedAt: isoDays(70, 10, 0),
        endedAt,
        renewalAt: null,
      });
      payments.push(pay(id, members[i], "success", "card", 99, "monthly", isoDays(40, 10, 12), ++paySeq));
      if (i === 4) payments.push(pay(id, members[i], "refunded", "card", 99, "monthly", isoDays(3, 14, 5), ++paySeq));
    }
    if (pro && !trial && !suspended) {
      const method: PaymentMethod = i % 5 === 0 ? "promptpay" : i % 5 === 1 ? "apple" : i % 5 === 2 ? "google" : "card";
      if (yearly) {
        payments.push(pay(id, members[i], "success", method, amount, "yearly", isoDays(1 + (i % 5), 9, (i * 3) % 50), ++paySeq));
      } else {
        const periods = Math.min(24, Math.max(1, Math.ceil(signupDays(i) / 30)));
        for (let k = 0; k < periods; k++) {
          payments.push(pay(id, members[i], "success", method, 99, "monthly", isoDays(k * 30 + (i % 4), 9, (i * 3 + k) % 50), ++paySeq));
        }
      }
    }
    if (i % 37 === 0) {
      const m = members[i];
      payments.push(pay(m.id, m, "failed", "card", pro && yearly ? 790 : 99, pro ? (yearly ? "yearly" : "monthly") : "monthly", isoHours(5 + (i % 9) * 3), ++paySeq));
    }
  }

  return { members, subscriptions, payments };
}

function pay(memberId: string, m: Member, status: Payment["status"], method: PaymentMethod, amount: number, cycle: "monthly" | "yearly" | null, paidAt: string, seq: number): Payment {
  return {
    id: `pay_${seq}`,
    memberId,
    memberName: m.name,
    email: m.email,
    status,
    method,
    amount,
    plan: "pro",
    cycle,
    paidAt,
    reference: `FQ-2612-${seq}`,
  };
}

interface Seed {
  id: string;
  title: string;
  body: string;
  lang?: "th" | "en";
  headline?: string;
  summary: string;
  points: string[];
  cat: string;
  topics: string[];
  source: string;
  importance?: 1 | 2 | 3;
  status: NewsStatus;
  fetched: string;
  slot?: string;
  published?: string;
  views?: [number, number, number];
  pin?: boolean;
  flag?: string;
  error?: string;
  channels?: Channel[];
}

function seeds(): Seed[] {
  const webapp: Channel[] = ["web", "app"];
  const push: Channel[] = ["web", "app", "push"];
  return [
    {
      id: "n01",
      title: "ต่างชาติขายสุทธิหุ้นไทยช่วงเช้า กลุ่มพลังงานถูกเทขาย",
      body: "ช่วงครึ่งเช้าของวันนี้นักลงทุนต่างชาติขายสุทธิในตลาดหุ้นไทยต่อเนื่องจากเมื่อวาน โดยแรงขายกระจุกในกลุ่มพลังงานและปิโตรเคมี มูลค่าซื้อขายยังต่ำกว่าค่าเฉลี่ยรายเดือน",
      summary: "ต่างชาติขายสุทธิหุ้นไทยช่วงเช้า แรงขายอยู่ในกลุ่มพลังงาน มูลค่าซื้อขายยังบาง",
      points: ["ต่างชาติขายสุทธิต่อเนื่อง", "กลุ่มพลังงานนำการปรับลง"],
      cat: "markets",
      topics: ["Stock Market"],
      source: "market-wire",
      status: "fetched",
      fetched: isoHours(0.6),
      channels: webapp,
    },
    {
      id: "n02",
      title: "สภาพคล่องระบบธนาคารยังสูง กนง.ย้ำกรอบนโยบาย",
      body: "ธนาคารแห่งประเทศไทยระบุว่าสภาพคล่องในระบบยังอยู่ในระดับสูง และอัตราดอกเบี้ยนโยบายยังอยู่ในกรอบที่สื่อสารไว้ ธนาคารพาณิชย์จึงยังไม่เร่งปรับดอกเบี้ยเงินฝาก",
      summary: "สภาพคล่องธนาคารยังสูง และดอกเบี้ยนโยบายยังอยู่ในกรอบเดิม",
      points: ["สภาพคล่องล้นระบบ", "ดอกเบี้ยนโยบายยังไม่เปลี่ยน"],
      cat: "banking",
      topics: ["Central Banking", "Banking"],
      source: "finance-today",
      importance: 2,
      status: "fetched",
      fetched: isoHours(1.1),
      channels: webapp,
    },
    {
      id: "n03",
      title: "เปิดรับฟังความเห็นแก้เกณฑ์กองทุนรวม",
      body: "หน่วยงานกำกับเปิดรับฟังความเห็นต่อร่างแก้เกณฑ์การเปิดเผยข้อมูลกองทุนรวม มีผลต่อเอกสารขายและวิธีคิดค่าธรรมเนียมปันผล",
      summary: "มีร่างแก้เกณฑ์กองทุนรวม เปิดรับฟังความเห็นถึงสิ้นเดือน",
      points: ["แก้การเปิดเผยข้อมูลกองทุน", "รับฟังความเห็นถึงสิ้นเดือน"],
      cat: "economy",
      topics: ["Financial Regulation & Compliance"],
      source: "policy-watch",
      status: "fetched",
      fetched: isoHours(1.8),
      channels: webapp,
    },
    {
      id: "n04",
      title: "หุ้นกลุ่มธนาคารบวก ตามคาดการณ์ส่วนต่างดอกเบี้ย",
      body: "นักวิเคราะห์หลายสำนักปรับมุมมองหุ้นธนาคารเป็นบวก หลังประเมินว่าส่วนต่างดอกเบี้ยจะทรงตัวได้ดีกว่าที่กังวลไว้ต้นไตรมาส",
      summary: "หุ้นแบงก์บวก นักวิเคราะห์มองส่วนต่างดอกเบี้ยทรงตัวได้",
      points: ["กลุ่มธนาคารนำตลาด", "ส่วนต่างดอกเบี้ยยังไม่แคบอย่างที่กลัว"],
      cat: "markets",
      topics: ["Stock Market", "Banking"],
      source: "capital-desk",
      status: "summarized",
      fetched: isoHours(3),
      channels: webapp,
    },
    {
      id: "n05",
      title: "Dollar firms, baht slips past 34.20",
      headline: "ดอลลาร์แข็ง ค่าเงินบาทอ่อนหลุด 34.20",
      lang: "en",
      body: "The baht weakened past 34.20 per dollar in morning trade as the dollar firmed on higher US yields. Importers were the main buyers of dollars.",
      summary: "เงินบาทอ่อนหลุด 34.20 ต่อดอลลาร์ ตามดอกเบี้ยพันธบัตรสหรัฐฯ ที่ปรับขึ้น ผู้นำเข้าเป็นฝั่งซื้อดอลลาร์",
      points: ["บาทอ่อนหลุด 34.20", "ผู้นำเข้าเร่งซื้อดอลลาร์"],
      cat: "trade",
      topics: ["Foreign Exchange"],
      source: "rates-desk",
      importance: 3,
      status: "summarized",
      fetched: isoHours(4),
      channels: push,
    },
    {
      id: "n06",
      title: "บริษัทค้าปลีกเตรียมออกหุ้นกู้ชุดใหม่",
      body: "บริษัทค้าปลีกรายใหญ่เตรียมวงเงินหุ้นกู้เพื่อรีไฟแนนซ์หุ้นกู้ที่ครบกำหนดไตรมาสหน้า อัตราดอกเบี้ยที่คุยกันยังไม่นิ่ง",
      summary: "",
      points: [],
      cat: "corporate",
      topics: ["Corporate Finance"],
      source: "finance-today",
      status: "summary_failed",
      fetched: isoHours(5),
      error: "โมเดลตอบโดยไม่มีแหล่งอ้างอิงครบตามกติกา จึงไม่ส่งเข้าสล็อต",
      channels: webapp,
    },
    {
      id: "n07",
      title: "โปรโมชันเงินฝากประจำเริ่มหมดช่วง",
      body: "ธนาคารขนาดกลางหลายแห่งประกาศยุติดอกเบี้ยพิเศษของเงินฝากประจำ 6 เดือน ตั้งแต่วันจันทร์หน้า",
      summary: "",
      points: [],
      cat: "personal",
      topics: ["Savings & Deposits"],
      source: "asia-brief",
      status: "summary_failed",
      fetched: isoHours(8),
      error: "คำตอบถูกตัดกลางคัน ระบบจะลองสรุปใหม่อีกครั้งในรอบถัดไป",
      channels: webapp,
    },
    {
      id: "n08",
      title: "บริษัทประกันปรับเบี้ยสุขภาพกลุ่มปีหน้า",
      body: "สมาคมประกันวินาศภัยส่งสัญญาณว่าเบี้ยประกันสุขภาพกลุ่มปีหน้ามีแนวโน้มปรับขึ้น ตามอัตราเคลมที่สูงต่อเนื่อง โดยยังไม่ระบุตัวเลขกลาง",
      summary: "เบี้ยประกันสุขภาพกลุ่มมีแนวโน้มขึ้นปีหน้า ตามเคลมที่ยังสูง ยังไม่มีตัวเลขกลาง",
      points: ["เบี้ยสุขภาพกลุ่มโน้มขึ้น", "ยังไม่มีการประกาศอัตราอย่างเป็นทางการ"],
      cat: "insurance",
      topics: ["Insurance"],
      source: "finance-today",
      importance: 2,
      status: "needs_review",
      fetched: isoHours(6),
      channels: webapp,
    },
    {
      id: "n09",
      title: "ปรับมุมมองอันดับความน่าเชื่อถือบริษัทประกัน",
      body: "สถาบันจัดอันดับปรับมุมมองบริษัทประกันสองแห่งเป็นลบ จากพอร์ตสุขภาพที่ขาดทุนต่อเนื่อง แต่ยังไม่ลดอันดับเครดิต",
      summary: "มุมมองอันดับเครดิตบริษัทประกันสองแห่งถูกปรับเป็นลบ ยังไม่มีการลดอันดับ",
      points: ["มุมมองเป็นลบสองแห่ง", "อันดับเครดิตยังเท่าเดิม"],
      cat: "insurance",
      topics: ["Credit Risk & Ratings", "Insurance"],
      source: "capital-desk",
      status: "needs_review",
      fetched: isoHours(22),
      channels: webapp,
    },
    {
      id: "n10",
      title: "ตลาดหุ้นไทยฟื้นช่วงเช้า กลุ่มธนาคารนำ",
      body: "ดัชนีฟื้นจากจุดต่ำสุดของสัปดาห์ แรงซื้อกลับเข้าหุ้นธนาคารขนาดใหญ่ มูลค่าซื้อขายเริ่มหนาขึ้นหลัง 10:30",
      summary: "หุ้นไทยฟื้นช่วงเช้า กลุ่มธนาคารนำการรีบาวด์ มูลค่าซื้อขายเริ่มหนา",
      points: ["ดัชนีฟื้นจากจุดต่ำของสัปดาห์", "หุ้นแบงก์ใหญ่ถูกซื้อกลับ"],
      cat: "markets",
      topics: ["Stock Market"],
      source: "market-wire",
      importance: 2,
      status: "scheduled",
      fetched: isoHours(5),
      slot: "2026-12-06T12:00:00+07:00",
      pin: true,
      channels: webapp,
    },
    {
      id: "n11",
      title: "ครม.เคาะกรอบงบประมาณปี 2570",
      body: "ที่ประชุมครม.ให้กรอบวงเงินงบประมาณปี 2570 โดยเน้นโครงการโครงสร้างพื้นฐานต่อเนื่องและการคลังที่ยังขาดดุล",
      summary: "ครม.ให้กรอบงบปี 2570 เน้นโครงสร้างพื้นฐาน และยังวางแผนขาดดุล",
      points: ["มีกรอบวงเงินปี 2570", "ขาดดุลการคลังยังอยู่"],
      cat: "economy",
      topics: ["Fiscal Policy & Public Finance"],
      source: "policy-watch",
      importance: 3,
      status: "scheduled",
      fetched: isoHours(7),
      slot: "2026-12-06T12:00:00+07:00",
      channels: push,
    },
    {
      id: "n12",
      title: "สินเชื่อบ้านใหม่ชะลอ ธนาคารเข้มงวดเพดานกู้",
      body: "ยอดขอสินเชื่อบ้านใหม่เดือนล่าสุดชะลอลง ธนาคารเพิ่มความเข้มงวดกับผู้กู้ที่ผ่อนต่อรายได้สูง และยังคงเพดาน LTV เดิม",
      summary: "สินเชื่อบ้านใหม่ชะลอ เพราะธนาคารเข้มกับภาระผ่อน เพดาน LTV ยังไม่เปลี่ยน",
      points: ["ยอดขอสินเชื่อบ้านชะลอ", "เกณฑ์ภาระหนี้เข้มขึ้น"],
      cat: "credit",
      topics: ["Lending & Loans"],
      source: "finance-today",
      status: "scheduled",
      fetched: isoHours(9),
      slot: "2026-12-06T12:00:00+07:00",
      channels: webapp,
    },
    {
      id: "n13",
      title: "สรรพากรขยายเวลายื่นแบบภาษีเงินได้นิติบุคคล",
      body: "กรมสรรพากรขยายเวลายื่นแบบออนไลน์สำหรับรอบบัญชีที่เพิ่งปิด โดยไม่มีเบี้ยปรับถ้ายื่นในกรอบใหม่",
      summary: "ยื่นแบบภาษีนิติบุคคลออนไลน์ได้ช้ากว่าเดิมในรอบนี้ โดยไม่คิดเบี้ยปรับถ้าอยู่ในกรอบใหม่",
      points: ["ขยายเวลายื่นแบบออนไลน์", "ไม่คิดเบี้ยปรับในกรอบใหม่"],
      cat: "corporate",
      topics: ["Taxation"],
      source: "finance-today",
      status: "scheduled",
      fetched: isoHours(10),
      slot: "2026-12-06T12:00:00+07:00",
      channels: webapp,
    },
    {
      id: "n14",
      title: "Bitcoin swings as traders argue over the next range",
      headline: "บิตคอยน์แกว่งแรง นักวิเคราะห์ให้กรอบกว้าง",
      lang: "en",
      body: "Bitcoin moved in a wide range overnight. One desk called it a breakout while another called it noise. No primary data was attached.",
      summary: "บิตคอยน์แกว่งในกรอบกว้าง คำอธิบายของแต่ละสำนักขัดกัน และยังไม่มีตัวเลขหลักประกอบ",
      points: ["ราคาแกว่งกว้างข้ามคืน", "สำนักข่าวให้กรอบไม่ตรงกัน"],
      cat: "markets",
      topics: ["Digital Assets & Crypto"],
      source: "asia-brief",
      status: "scheduled",
      fetched: isoHours(11),
      slot: "2026-12-06T18:00:00+07:00",
      flag: "คุณภาพต่ำ: มีแหล่งเดียว และไม่มีตัวเลขอ้างอิง",
      channels: webapp,
    },
    {
      id: "n15",
      title: "ธนาคารพาณิชย์ทยอยลด MLR",
      body: "ธนาคารใหญ่ประกาศลดอัตราดอกเบี้ยเงินกู้ลูกค้ารายใหญ่ชั้นดี มีผลต้นสัปดาห์หน้า ตามทิศทางต้นทุนที่ผ่อนลง",
      summary: "ธนาคารใหญ่ลด MLR มีผลต้นสัปดาห์หน้า ตามต้นทุนดอกเบี้ยที่ลดลง",
      points: ["MLR ปรับลง", "มีผลต้นสัปดาห์หน้า"],
      cat: "banking",
      topics: ["Banking", "Lending & Loans"],
      source: "finance-today",
      importance: 2,
      status: "scheduled",
      fetched: isoHours(12),
      slot: "2026-12-06T18:00:00+07:00",
      channels: webapp,
    },
    {
      id: "n16",
      title: "ส่งออกอิเล็กทรอนิกส์เดือนพฤศจิกายนโตต่อเนื่อง",
      body: "ตัวเลขเบื้องต้นชี้การส่งออกอิเล็กทรอนิกส์ยังโตจากฐานปีก่อน ตามคำสั่งซื้อชิ้นส่วนจากต่างประเทศ",
      summary: "ส่งออกอิเล็กทรอนิกส์เดือนพฤศจิกายนยังโต ตามคำสั่งซื้อชิ้นส่วน",
      points: ["อิเล็กทรอนิกส์ยังเป็นตัวนำ", "คำสั่งซื้อจากต่างประเทศยังมา"],
      cat: "trade",
      topics: ["Export Finance"],
      source: "rates-desk",
      status: "scheduled",
      fetched: isoHours(14),
      slot: "2026-12-06T18:00:00+07:00",
      channels: webapp,
    },
    {
      id: "n17",
      title: "กองทุนสำรองเลี้ยงชีพเพิ่มทางเลือกความเสี่ยงต่ำ",
      body: "คณะกรรมการกองทุนสำรองเลี้ยงชีพของบริษัทจดทะเบียนหลายแห่งเพิ่มนโยบายตลาดเงิน เพื่อรับสมาชิกที่อยากลดความผันผวน",
      summary: "กองทุนสำรองเลี้ยงชีพเพิ่มนโยบายความเสี่ยงต่ำ รับคนที่อยากลดความผันผวนของพอร์ต",
      points: ["มีนโยบายตลาดเงินเพิ่ม", "เป้าคือคนที่รับความเสี่ยงได้น้อย"],
      cat: "personal",
      topics: ["Retirement & Pension"],
      source: "capital-desk",
      status: "scheduled",
      fetched: isoHours(16),
      slot: "2026-12-07T07:00:00+07:00",
      channels: webapp,
    },
    {
      id: "n18",
      title: "จับตาถ้อยแถลงกนง. รอบเดือนธันวาคม",
      body: "ตลาดรอถ้อยแถลงคณะกรรมการนโยบายการเงินสัปดาห์หน้า โจทย์คือดอกเบี้ยจะคงหรือเริ่มส่งสัญญาณผ่อนเพิ่ม",
      summary: "สัปดาห์หน้ากนง.ประชุม ตลาดรอดูว่าจะคงดอกเบี้ยหรือส่งสัญญาณผ่อนเพิ่ม",
      points: ["ประชุมกนง.สัปดาห์หน้า", "ประเด็นคือจังหวะการผ่อนคลาย"],
      cat: "economy",
      topics: ["Central Banking", "Macroeconomics"],
      source: "policy-watch",
      importance: 3,
      status: "scheduled",
      fetched: isoHours(18),
      slot: "2026-12-07T07:00:00+07:00",
      channels: push,
    },
    {
      id: "n19",
      title: "กองทุนรวมตราสารหนี้เงินไหลเข้าสัปดาห์นี้",
      body: "กองทุนตราสารหนี้ระยะสั้นมียอดซื้อสุทธิต่อเนื่อง ขณะที่กองทุนหุ้นไทยยังถูกไถ่ถอนบางส่วน",
      summary: "เงินไหลเข้ากองทุนตราสารหนี้ระยะสั้น ส่วนกองทุนหุ้นไทยยังถูกไถ่ถอนบางส่วน",
      points: ["ตราสารหนี้ได้เงินไหลเข้า", "กองทุนหุ้นไทยยังถูกขาย"],
      cat: "markets",
      topics: ["Funds & Asset Management", "Fixed Income & Bonds"],
      source: "capital-desk",
      status: "scheduled",
      fetched: isoHours(20),
      slot: "2026-12-07T12:00:00+07:00",
      channels: webapp,
    },
    {
      id: "n20",
      title: "SET ปิดบวกเมื่อวาน กลุ่มพลังงานนำตลาด",
      body: "ดัชนีปิดบวกจากแรงซื้อหุ้นพลังงานและปิโตรเคมี หลังราคาน้ำมันตลาดโลกฟื้น มูลค่าซื้อขายกลับมาใกล้ค่าเฉลี่ย",
      summary: "หุ้นไทยปิดบวกเมื่อวาน กลุ่มพลังงานนำ ตามน้ำมันที่ฟื้น",
      points: ["SET ปิดบวก", "พลังงานและปิโตรเคมีนำ"],
      cat: "markets",
      topics: ["Stock Market"],
      source: "market-wire",
      status: "published",
      fetched: isoHours(28),
      slot: "2026-12-06T07:00:00+07:00",
      published: "2026-12-06T07:00:00+07:00",
      views: [860, 640, 0],
      channels: webapp,
    },
    {
      id: "n21",
      title: "เงินเฟ้อเดือนพฤศจิกายนชะลอตามพลังงาน",
      body: "เงินเฟ้อทั่วไปเดือนพฤศจิกายนชะลอลงจากหมวดพลังงาน ขณะที่เงินเฟ้อพื้นฐานยังทรงตัว",
      summary: "เงินเฟ้อพฤศจิกายนชะลอเพราะพลังงาน แต่เงินเฟ้อพื้นฐานยังนิ่ง",
      points: ["เงินเฟ้อทั่วไปชะลอ", "เงินเฟ้อพื้นฐานยังทรง"],
      cat: "economy",
      topics: ["Macroeconomics"],
      source: "policy-watch",
      importance: 3,
      status: "published",
      fetched: isoHours(30),
      slot: "2026-12-06T07:00:00+07:00",
      published: "2026-12-06T07:00:00+07:00",
      views: [1420, 1180, 360],
      channels: push,
    },
    {
      id: "n22",
      title: "Fed minutes show no rush to cut again",
      headline: "รายงานการประชุม Fed ชี้ยังไม่รีบลดดอกเบี้ย",
      lang: "en",
      body: "Minutes of the latest FOMC meeting showed most officials wanted clearer evidence that inflation is cooling before another cut. Treasury yields edged up after the release.",
      summary: "รายงานการประชุมเฟดชี้ว่ากรรมการส่วนใหญ่ยังไม่พร้อมลดดอกเบี้ยรอบถัดไป จนกว่าเงินเฟ้อจะชะลอชัดขึ้น บอนด์ยีลด์ปรับขึ้นเล็กน้อยหลังเอกสารออก",
      points: ["เฟดยังไม่รีบลดดอกเบี้ย", "ยีลด์สหรัฐฯ ขยับขึ้นหลังรายงานออก"],
      cat: "banking",
      topics: ["Central Banking"],
      source: "rates-desk",
      importance: 3,
      status: "published",
      fetched: "2026-12-05T15:10:00+07:00",
      slot: "2026-12-05T18:00:00+07:00",
      published: "2026-12-05T18:00:00+07:00",
      views: [2340, 1860, 540],
      channels: push,
    },
    {
      id: "n23",
      title: "หุ้นกลางและเล็กเด้งรับแรงซื้อระยะสั้น",
      body: "หุ้นนอก SET50 เด้งแรงในรอบบ่าย มูลค่าซื้อขายที่รายงานในสำนักหนึ่งไม่ตรงกับสรุปของตลาดหลักทรัพย์",
      summary: "หุ้นกลาง-เล็กเด้งช่วงบ่าย แต่ตัวเลขมูลค่าซื้อขายจากแหล่งข่าวไม่ตรงกับสรุปทางการ",
      points: ["หุ้นกลาง-เล็กเด้งระยะสั้น", "ตัวเลขมูลค่าซื้อขายยังไม่ตรงกัน"],
      cat: "markets",
      topics: ["Stock Market"],
      source: "asia-brief",
      status: "published",
      fetched: "2026-12-05T14:00:00+07:00",
      slot: "2026-12-05T18:00:00+07:00",
      published: "2026-12-05T18:00:00+07:00",
      views: [540, 410, 0],
      flag: "ตัวเลขมูลค่าซื้อขายไม่ตรงกับสรุปของตลาด",
      channels: webapp,
    },
    {
      id: "n24",
      title: "หุ้นกู้บริษัทพลังงานได้รับความสนใจ",
      body: "นักลงทุนสถาบันจองซื้อหุ้นกู้บริษัทพลังงานอายุ 3 ปี ดอกเบี้ยสูงกว่าพันธบัตรรัฐบาลพอสมควร",
      summary: "หุ้นกู้พลังงานอายุ 3 ปีถูกจอง โดยให้ส่วนต่างสูงกว่าพันธบัตรรัฐบาล",
      points: ["ดีลหุ้นกู้พลังงานขายได้", "ส่วนต่างสูงกว่าพันธบัตรรัฐบาล"],
      cat: "credit",
      topics: ["Fixed Income & Bonds", "Corporate Finance"],
      source: "capital-desk",
      status: "published",
      fetched: "2026-12-05T08:40:00+07:00",
      slot: "2026-12-05T12:00:00+07:00",
      published: "2026-12-05T12:00:00+07:00",
      views: [980, 760, 0],
      channels: webapp,
    },
    {
      id: "n25",
      title: "เงินฝากประจำดอกเบี้ยพิเศษเริ่มหมดโปร",
      body: "สามธนาคารประกาศยุติแคมเปญดอกเบี้ยเงินฝาก 5 เดือน ผู้ฝากที่ครบกำหนดต้องเลือกต่ออายุในอัตราปกติ",
      summary: "แคมเปญเงินฝากดอกเบี้ยพิเศษกำลังหมด ผู้ฝากครบกำหนดจะได้อัตราปกติ",
      points: ["โปรเงินฝากกำลังจบ", "ต่ออายุแล้วได้อัตราปกติ"],
      cat: "personal",
      topics: ["Savings & Deposits"],
      source: "finance-today",
      status: "published",
      fetched: "2026-12-05T05:20:00+07:00",
      slot: "2026-12-05T07:00:00+07:00",
      published: "2026-12-05T07:00:00+07:00",
      views: [1100, 890, 0],
      channels: webapp,
    },
    {
      id: "n26",
      title: "บาทอ่อนหนุนผู้ส่งออก แต่ผู้นำเข้าเริ่มมีต้นทุนเพิ่ม",
      body: "ค่าเงินบาทที่อ่อนลงช่วยรายได้ผู้ส่งออกที่รับเป็นดอลลาร์ ขณะที่ผู้นำเข้าพลังงานเริ่มล็อกต้นทุน",
      summary: "บาทอ่อนช่วยผู้ส่งออก แต่ผู้นำเข้าพลังงานเริ่มล็อกอัตราแลกเปลี่ยน",
      points: ["ผู้ส่งออกได้ประโยชน์ระยะสั้น", "ผู้นำเข้าเร่งป้องกันความเสี่ยง"],
      cat: "trade",
      topics: ["Foreign Exchange", "Export Finance"],
      source: "rates-desk",
      status: "published",
      fetched: "2026-12-04T16:00:00+07:00",
      slot: "2026-12-04T18:00:00+07:00",
      published: "2026-12-04T18:00:00+07:00",
      views: [760, 540, 0],
      channels: webapp,
    },
    {
      id: "n27",
      title: "ต่างชาติขายสุทธิหุ้นไทยต่อเนื่องเป็นวันที่สาม",
      body: "นักลงทุนต่างชาติขายสุทธิสามวันทำการติด แรงขายกระจายในหุ้นใหญ่ ขณะที่รายย่อยซื้อสวนบางส่วน",
      summary: "ต่างชาติขายสุทธิวันที่สาม รายย่อยซื้อสวนบางส่วนในหุ้นใหญ่",
      points: ["ขายสุทธิสามวันติด", "รายย่อยเป็นฝั่งซื้อสวน"],
      cat: "markets",
      topics: ["Stock Market"],
      source: "market-wire",
      importance: 2,
      status: "published",
      fetched: "2026-12-03T16:10:00+07:00",
      slot: "2026-12-03T18:00:00+07:00",
      published: "2026-12-03T18:00:00+07:00",
      views: [1680, 1320, 0],
      channels: webapp,
    },
    {
      id: "n28",
      title: "ลือห้างค้าปลีกเตรียมควบรวม",
      body: "มีกระแสว่าสองห้างกำลังเจรจาควบรวม แต่ไม่มีเอกสารหรือแหล่งที่ยืนยันได้",
      summary: "มีข่าวลือเรื่องควบรวมห้างค้าปลีก โดยยังไม่มีแหล่งยืนยัน",
      points: ["เป็นข่าวลือ", "ยังไม่มีเอกสารประกอบ"],
      cat: "corporate",
      topics: ["Mergers & Acquisitions"],
      source: "asia-brief",
      status: "hidden",
      fetched: "2026-12-02T05:00:00+07:00",
      slot: "2026-12-02T07:00:00+07:00",
      published: "2026-12-02T07:00:00+07:00",
      views: [320, 210, 0],
      flag: "ซ่อนเพราะเป็นข่าวลือ ไม่มีแหล่งยืนยัน",
      channels: webapp,
    },
  ];
}

function toNews(s: Seed): AdminNewsItem {
  const waiting = s.status === "fetched" || s.status === "summary_failed";
  const channels = s.channels ?? (s.importance === 3 ? ["web", "app", "push"] : ["web", "app"]);
  return {
    id: s.id,
    originalTitle: s.title,
    originalBody: s.body,
    originalLang: s.lang ?? "th",
    headline: waiting ? "" : s.headline ?? s.title,
    summary: waiting ? "" : s.summary,
    keyPoints: waiting ? [] : s.points,
    draftSummary: s.summary,
    draftPoints: s.points,
    sourceId: s.source,
    categoryId: s.cat,
    topics: s.topics,
    status: s.status,
    importance: s.importance ?? 2,
    fetchedAt: s.fetched,
    summarizedAt: waiting ? null : new Date(Date.parse(s.fetched) + 16 * 60000).toISOString(),
    scheduledFor: s.slot ?? null,
    publishedAt: s.published ?? null,
    channels,
    viewsWeb: s.views?.[0] ?? 0,
    viewsApp: s.views?.[1] ?? 0,
    pushOpens: s.views?.[2] ?? 0,
    model: s.status === "fetched" ? null : "gpt-4.1-mini",
    autoScheduled: s.status === "scheduled" || s.status === "published",
    pinned: Boolean(s.pin),
    flagged: Boolean(s.flag),
    flagReason: s.flag ?? null,
    summaryError: s.error ?? null,
    sourceUrl: `https://example.com/news/${s.id}`,
  };
}

function buildAi(dates: string[]): AiCostRow[] {
  const rows: AiCostRow[] = [];
  dates.forEach((date, i) => {
    const summary = 120 + ((i * 13) % 35);
    const ask = 30 + ((i * 5) % 20);
    const wrap = i % 7 === 4 ? 5 : 0;
    rows.push({ date, model: "gpt-4.1-mini", feature: "summary", requests: summary, cost: satang(summary * 0.45) });
    rows.push({ date, model: "gpt-4.1", feature: "ask", requests: ask, cost: satang(ask * 1.8) });
    if (wrap) rows.push({ date, model: "gpt-4.1", feature: "wrap", requests: wrap, cost: satang(wrap * 6.5) });
  });
  return rows;
}

const EXTRA_HEADLINES = [
  "หุ้นไทยแกว่งตามตลาดต่างประเทศ",
  "เงินบาทเคลื่อนไหวในกรอบแคบ",
  "กองทุนตราสารหนี้มียอดซื้อสุทธิ",
  "ธนาคารคงดอกเบี้ยเงินฝากประจำ",
  "สินเชื่อธุรกิจขนาดกลางโตช้าลง",
  "ส่งออกอาหารแปรรูปยังขยายตัว",
  "บริษัทจดทะเบียนประกาศปันผลระหว่างกาล",
  "นักลงทุนสถาบันซื้อสุทธิหุ้นใหญ่",
  "ค่าไฟงวดหน้ายังเป็นประเด็นต้นทุน",
  "ประกันรถยนต์ปรับเบี้ยตามสถิติเคลม",
  "ตลาดพันธบัตรรัฐบาลเงียบในช่วงเช้า",
  "ผู้ประกอบการเร่งล็อกอัตราแลกเปลี่ยน",
];

/** Deterministic filler so the lists are long enough to paginate. Curated seeds stay first. */
function extraNews(): AdminNewsItem[] {
  const sources = ["finance-today", "market-wire", "rates-desk", "asia-brief", "capital-desk"];
  const cats = GROUP_META.map((g) => g.id);
  const out: AdminNewsItem[] = [];
  for (let i = 0; i < 220; i++) {
    const categoryId = i % 17 === 0 ? "insurance" : cats[i % cats.length];
    const meta = GROUP_META.find((g) => g.id === categoryId) ?? GROUP_META[0];
    const roll = i % 20;
    let status: NewsStatus = "published";
    if (roll === 0) status = "fetched";
    else if (roll === 1) status = "summarized";
    else if (roll === 2) status = "summary_failed";
    else if (roll === 3) status = "hidden";
    else if (categoryId === "insurance" && roll < 8) status = "needs_review";
    else if (roll === 4 && i < 40) status = "scheduled";
    const daysAgo = status === "scheduled" ? 1 : 2 + (i % 55);
    const slot = meta.slots[i % meta.slots.length];
    const [hh, mm] = slot.split(":").map(Number);
    const fetchedAt = isoDays(daysAgo, Math.max(0, hh - 2), (i * 7) % 50);
    const when = status === "scheduled" ? isoDays(-(1 + (i % 4)), hh, mm) : isoDays(daysAgo, hh, mm);
    const title = `${EXTRA_HEADLINES[i % EXTRA_HEADLINES.length]} รอบ ${i + 1}`;
    const summary = status === "fetched" || status === "summary_failed" ? "" : `${title} สรุปอัตโนมัติจากแหล่งข่าว เพื่อเข้าสล็อตของหมวดโดยไม่ต้องรอคนตรวจ`;
    out.push({
      id: `nx${String(i + 1).padStart(3, "0")}`,
      originalTitle: title,
      originalBody: `${title} เป็นข่าวตัวอย่างที่สร้างจากตัวสร้างเลขชุดเดิม เพื่อให้ตารางข่าวและประวัติการเผยแพร่ยาวพอจะแบ่งหน้า`,
      originalLang: "th",
      headline: summary ? title : "",
      summary,
      keyPoints: summary ? ["เป็นข่าวชุดตัวอย่าง", "เข้าคิวตามสล็อตของหมวด"] : [],
      draftSummary: `${title} สรุปอัตโนมัติจากแหล่งข่าว`,
      draftPoints: ["เป็นข่าวชุดตัวอย่าง"],
      sourceId: sources[i % sources.length],
      categoryId,
      topics: [ALL_TOPICS[i % ALL_TOPICS.length]],
      status,
      importance: ((i % 3) + 1) as 1 | 2 | 3,
      fetchedAt,
      summarizedAt: status === "fetched" || status === "summary_failed" ? null : new Date(Date.parse(fetchedAt) + 12 * 60000).toISOString(),
      scheduledFor: status === "scheduled" || status === "published" || status === "hidden" ? when : null,
      publishedAt: status === "published" || status === "hidden" ? when : null,
      channels: i % 3 === 0 ? ["web", "app", "push"] : ["web", "app"],
      viewsWeb: status === "published" || status === "hidden" ? 80 + ((i * 17) % 900) : 0,
      viewsApp: status === "published" || status === "hidden" ? 40 + ((i * 13) % 700) : 0,
      pushOpens: i % 3 === 0 && (status === "published" || status === "hidden") ? (i * 3) % 120 : 0,
      model: status === "fetched" ? null : "gpt-4.1-mini",
      autoScheduled: status === "scheduled" || status === "published",
      pinned: false,
      flagged: i % 29 === 0,
      flagReason: i % 29 === 0 ? "ปักธงอัตโนมัติเพราะแหล่งเดียว" : null,
      summaryError: status === "summary_failed" ? "โมเดลตอบไม่จบในรอบนี้" : null,
      sourceUrl: `https://example.com/news/nx${i + 1}`,
    });
  }
  return out;
}

function buildSnapshot(): AdminSnapshot {
  const { members, subscriptions, payments } = buildMembers();
  const categories: NewsCategory[] = GROUP_META.map((g) => ({
    id: g.id,
    nameTh: g.th,
    description: g.description,
    slots: g.slots,
    requireReview: g.requireReview,
    enabled: true,
  }));
  const news = [...seeds().map(toNews), ...extraNews()];
  const today = bkkDateKey(ADMIN_NOW_ISO);
  const sources: NewsSource[] = [
    { id: "finance-today", name: "Finance Today Desk", kind: "สำนักข่าว", url: "https://example.com/finance-today", status: "ok", lastFetchAt: isoHours(0.4), lastError: null, requireReview: false, fetchedToday: 0 },
    { id: "market-wire", name: "Market Wire", kind: "สายข่าวตลาด", url: "https://example.com/market-wire", status: "ok", lastFetchAt: isoHours(0.2), lastError: null, requireReview: false, fetchedToday: 0 },
    { id: "rates-desk", name: "Global Rates Desk", kind: "สายข่าวต่างประเทศ", url: "https://example.com/rates-desk", status: "ok", lastFetchAt: isoHours(1.2), lastError: null, requireReview: false, fetchedToday: 0 },
    { id: "policy-watch", name: "Policy Watch TH", kind: "กฎระเบียบ", url: "https://example.com/policy-watch", status: "error", lastFetchAt: isoHours(3), lastError: "หมดเวลาเชื่อมต่อหลัง 30 วินาที รอบ 09:00 ไม่เข้า", requireReview: false, fetchedToday: 0 },
    { id: "asia-brief", name: "Asia Markets Brief", kind: "สรุปรายภูมิภาค", url: "https://example.com/asia-brief", status: "ok", lastFetchAt: isoHours(2), lastError: null, requireReview: false, fetchedToday: 0 },
    { id: "capital-desk", name: "ทุนรายวัน", kind: "ตลาดทุนไทย", url: "https://example.com/capital-desk", status: "ok", lastFetchAt: isoHours(0.8), lastError: null, requireReview: false, fetchedToday: 0 },
    { id: "regulatory-brief", name: "Regulatory Brief", kind: "เอกสารทางการ", url: "https://example.com/regulatory-brief", status: "blocked", lastFetchAt: isoDays(6, 11, 0), lastError: "บล็อกโดยผู้ดูแล เพราะดึงข่าวซ้ำและนอกหมวดบ่อย", requireReview: false, fetchedToday: 0 },
  ];
  for (const src of sources) src.fetchedToday = news.filter((n) => n.sourceId === src.id && bkkDateKey(n.fetchedAt) === today).length;

  const publications: Publication[] = [];
  for (const n of news) {
    if ((n.status === "published" || n.status === "hidden") && n.publishedAt) {
      for (const ch of n.channels) {
        publications.push({
          id: `pub_${n.id}_${ch}`,
          newsId: n.id,
          channel: ch,
          publishedAt: n.publishedAt,
          views: ch === "web" ? n.viewsWeb : ch === "app" ? n.viewsApp : n.pushOpens,
          status: "sent",
        });
      }
    }
  }

  const dates: string[] = [];
  for (let i = 29; i >= 0; i--) dates.push(bkkDateKey(isoDays(i, 12, 0)));
  const aiCosts = buildAi(dates);
  const month = bkkMonthKey(ADMIN_NOW_ISO);
  const otherCosts: OtherCost[] = [
    { id: "oc1", label: "โฮสติ้ง", category: "hosting", amount: 399, month, note: "แพ็กเกจ Cloud รายเดือน" },
    { id: "oc2", label: "โดเมน finquett.com", category: "domain", amount: 49, month, note: "เฉลี่ยจากค่าต่ออายุรายปี" },
    { id: "oc3", label: "ค่านักพัฒนาแอป", category: "store", amount: 291, month, note: "Apple และ Google เฉลี่ยต่อเดือน" },
    { id: "oc4", label: "อีเมลธุรกรรม", category: "email", amount: 180, month, note: "OTP และใบเสร็จ" },
  ];

  let cumulative = members.filter((m) => bkkDateKey(m.signupAt) < dates[0]).length;
  const daily: DailyPoint[] = dates.map((date, i) => {
    const signups = members.filter((m) => bkkDateKey(m.signupAt) === date).length;
    cumulative += signups;
    const revenue = satang(
      payments.filter((p) => bkkDateKey(p.paidAt) === date && p.status === "success").reduce((s, p) => s + p.amount, 0) -
        payments.filter((p) => bkkDateKey(p.paidAt) === date && p.status === "refunded").reduce((s, p) => s + p.amount, 0),
    );
    const dayAi = aiCosts.filter((r) => r.date === date);
    const actualNews = news.filter((n) => bkkDateKey(n.fetchedAt) === date).length;
    return {
      date,
      signups,
      cumulativeMembers: cumulative,
      revenue,
      aiCost: satang(dayAi.reduce((s, r) => s + r.cost, 0)),
      newsIngested: Math.max(38 + ((i * 9) % 22), actualNews),
      aiRequests: dayAi.reduce((s, r) => s + r.requests, 0),
      satisfaction: satang(0.74 + (i % 5) * 0.03) > 1 ? 0.9 : 0.74 + (i % 5) * 0.03,
    };
  });

  const inMonth = (iso: string) => bkkMonthKey(iso) === month;
  const revenueMonth = satang(
    payments.filter((p) => inMonth(p.paidAt) && p.status === "success").reduce((s, p) => s + p.amount, 0) -
      payments.filter((p) => inMonth(p.paidAt) && p.status === "refunded").reduce((s, p) => s + p.amount, 0),
  );
  const refundsMonth = satang(payments.filter((p) => inMonth(p.paidAt) && p.status === "refunded").reduce((s, p) => s + p.amount, 0));
  const failedMonth = payments.filter((p) => inMonth(p.paidAt) && p.status === "failed").length;
  const aiCostMonth = satang(aiCosts.filter((r) => r.date.startsWith(month)).reduce((s, r) => s + r.cost, 0));
  const otherCostMonth = otherCosts.filter((c) => c.month === month).reduce((s, c) => s + c.amount, 0);
  const proCount = members.filter((m) => m.plan === "pro").length;
  const activePro = members.filter((m) => m.plan === "pro" && m.status === "active" && !m.trialEndsAt).length;
  let mrr = 0;
  for (const m of members) {
    if (m.plan !== "pro" || m.status !== "active" || m.trialEndsAt) continue;
    mrr += m.billingCycle === "yearly" ? 790 / 12 : 99;
  }
  mrr = satang(mrr);
  const cancelled = subscriptions.filter((s) => s.status === "cancelled" && s.endedAt && NOW - Date.parse(s.endedAt) <= 30 * DAY).length;
  const dau = members.filter((m) => NOW - Date.parse(m.lastActiveAt) <= DAY).length;
  const mau = members.filter((m) => NOW - Date.parse(m.lastActiveAt) <= 30 * DAY).length;
  const kpis: Kpis = {
    totalMembers: members.length,
    newToday: members.filter((m) => bkkDateKey(m.signupAt) === today).length,
    new7d: members.filter((m) => NOW - Date.parse(m.signupAt) <= 7 * DAY).length,
    new30d: members.filter((m) => NOW - Date.parse(m.signupAt) <= 30 * DAY).length,
    dau,
    mau,
    proCount,
    freeCount: members.length - proCount,
    conversion: proCount / members.length,
    mrr,
    arr: satang(mrr * 12),
    arpu: satang(mrr / members.length),
    revenueMonth,
    refundsMonth,
    failedMonth,
    aiCostMonth,
    otherCostMonth,
    grossMargin: revenueMonth > 0 ? (revenueMonth - aiCostMonth) / revenueMonth : 0,
    profit: satang(revenueMonth - aiCostMonth - otherCostMonth),
    churn: cancelled / (activePro + cancelled),
  };

  const failedPay = payments.filter((p) => p.status === "failed").length;
  const summaryFailed = news.filter((n) => n.status === "summary_failed").length;
  const needsReview = news.filter((n) => n.status === "needs_review").length;
  const alerts = [
    { id: "a1", tone: "danger" as const, title: `การชำระเงินไม่สำเร็จ ${failedPay} รายการ`, detail: "มีการตัดเงิน Pro ที่ถูกปฏิเสธ ยังไม่ยกเลิกแพ็กเกจ", href: "/admin/payments" },
    { id: "a2", tone: "danger" as const, title: "แหล่งข่าว Policy Watch TH ดึงไม่ได้", detail: "หมดเวลาเชื่อมต่อหลัง 30 วินาที ในรอบ 09:00", href: "/admin/news/sources" },
    { id: "a3", tone: "warning" as const, title: `สรุปข่าวไม่สำเร็จ ${summaryFailed} รายการ`, detail: "ข่าวเหล่านี้ไม่ถูกส่งเข้าสล็อตอัตโนมัติ", href: "/admin/news" },
    { id: "a4", tone: "warning" as const, title: `รอตรวจ ${needsReview} รายการ`, detail: "เฉพาะหมวดประกันภัยที่เปิดบังคับตรวจ", href: "/admin/news" },
  ];

  const feedback: AiFeedback[] = [
    fb("f1", 1, "up", "สรุปสั้น อ่านจบก่อนประชุมเช้า", "summary", "n22", null, isoHours(6), true),
    fb("f2", 6, "up", "ประเด็นหลักตรงกับที่อยากรู้เรื่องดอกเบี้ย", "summary", "n22", null, isoHours(20), true),
    fb("f3", 12, "down", "ยังไม่ชัดว่ากระทบคนผ่อนบ้านแค่ไหน", "summary", "n24", null, isoHours(26), false),
    fb("f4", 18, "up", "", "ask", null, "ทำไมบาทถึงอ่อนทั้งที่ส่งออกดี", isoHours(8), false),
    fb("f5", 22, "down", "ตอบกว้างไป ไม่ได้ชี้ข่าวที่อ้าง", "ask", null, "วันนี้ควรระวังหุ้นกลุ่มไหน", isoHours(5), false),
    fb("f6", 26, "up", "Wrap สัปดาห์นี้จบในสามนาทีจริง", "wrap", null, null, isoDays(2, 9, 0), true),
    fb("f7", 30, "up", "ป้ายความสำคัญช่วยจัดลำดับได้", "summary", "n21", null, isoHours(3), false),
    fb("f8", 9, "down", "ตัวเลขซื้อขายในสรุปดูไม่ตรง", "summary", "n23", null, isoDays(1, 8, 40), false),
    fb("f9", 34, "up", "ถามต่อแล้วได้แหล่งให้เปิดอ่าน", "ask", "n22", "เฟดจะลดดอกเบี้ยเดือนนี้ไหม", isoDays(1, 19, 12), true),
    fb("f10", 3, "up", "", "summary", "n25", null, isoHours(15), true),
    fb("f11", 42, "down", "อยากได้ผลต่อพอร์ตกองทุนชัดกว่านี้", "wrap", null, null, isoDays(3, 11, 0), true),
    fb("f12", 15, "up", "ภาษาอ่านง่าย ไม่เหมือนแปลตรงตัว", "summary", "n26", null, isoDays(2, 18, 20), false),
  ];

  const admins: AdminUser[] = [
    { id: "adm_01", name: "นภัสสร ตั้งตรง", email: "napatsorn@finquett.test", role: "super", lastSeenAt: isoHours(0.2), status: "active" },
    { id: "adm_02", name: "ภาคิน วงศ์ใหญ่", email: "phakin@finquett.test", role: "admin", lastSeenAt: isoHours(3), status: "active" },
    { id: "adm_03", name: "มินตรา สุขใจ", email: "mintra@finquett.test", role: "support", lastSeenAt: isoHours(1), status: "active" },
    { id: "adm_04", name: "วีรภัทร แสงทอง", email: "weerapat@finquett.test", role: "viewer", lastSeenAt: isoDays(1, 16, 40), status: "active" },
    { id: "adm_05", name: "ชลธิชา มณีรัตน์", email: "chonticha@finquett.test", role: "support", lastSeenAt: isoDays(2, 11, 0), status: "invited" },
  ];

  const audit: AuditEvent[] = [
    { id: "au1", at: isoHours(1), actor: "นภัสสร ตั้งตรง", actorRole: "super", action: "ซ่อนข่าว", target: "ลือห้างค้าปลีกเตรียมควบรวม", detail: "ดึงออกจากเว็บและแอป เพราะไม่มีแหล่งยืนยัน" },
    { id: "au2", at: isoHours(2), actor: "ภาคิน วงศ์ใหญ่", actorRole: "admin", action: "ปักหมุดข่าว", target: "ตลาดหุ้นไทยฟื้นช่วงเช้า", detail: "ปักให้อยู่ต้นสล็อต 12:00 ของหมวดตลาดทุน" },
    { id: "au3", at: isoHours(5), actor: "ระบบ", actorRole: "admin", action: "จัดเข้าสล็อตอัตโนมัติ", target: "สล็อต 12:00 วันนี้", detail: "4 ข่าวที่สรุปแล้วถูกใส่สล็อตถัดไป โดยไม่ผ่านคนตรวจ" },
    { id: "au4", at: isoDays(1, 11, 20), actor: "นภัสสร ตั้งตรง", actorRole: "super", action: "บล็อกแหล่งข่าว", target: "Regulatory Brief", detail: "หยุดดึงเพราะข่าวซ้ำและหลุดหมวด" },
    { id: "au5", at: isoDays(1, 15, 0), actor: "มินตรา สุขใจ", actorRole: "support", action: "บันทึกโน้ตสมาชิก", target: "ศิริพร แก้วมณี", detail: "รอตรวจใบเสร็จที่แจ้งว่าถูกตัดซ้ำ" },
    { id: "au6", at: isoDays(2, 9, 40), actor: "ภาคิน วงศ์ใหญ่", actorRole: "admin", action: "เปิดบังคับตรวจ", target: "หมวดประกันภัยและความเสี่ยง", detail: "ข่าวประกันต้องมีคนดูก่อนเข้าสล็อต" },
    { id: "au7", at: isoDays(3, 14, 5), actor: "นภัสสร ตั้งตรง", actorRole: "super", action: "ระงับสมาชิก", target: "นภา อินทรสุข", detail: "พบบัญชีซ้ำหลายเบอร์" },
    { id: "au8", at: isoDays(4, 10, 0), actor: "นภัสสร ตั้งตรง", actorRole: "super", action: "เชิญผู้ดูแล", target: "chonticha@finquett.test", detail: "บทบาท Support ยังไม่กดรับคำเชิญ" },
    { id: "au9", at: isoDays(6, 18, 12), actor: "ภาคิน วงศ์ใหญ่", actorRole: "admin", action: "แก้สล็อตหมวด", target: "ตลาดทุนและการลงทุน", detail: "เพิ่มสล็อต 12:00 นอกเหนือจาก 07:00 และ 18:00" },
    { id: "au10", at: isoDays(8, 9, 0), actor: "มินตรา สุขใจ", actorRole: "support", action: "ปิดคำร้อง", target: "TK-1042", detail: "ผู้ใช้เปลี่ยนหัวข้อที่ติดตามได้แล้ว" },
  ];

  const disabled = new Set(["Reinsurance", "Financial Research & Analytics"]);
  const topics: AdminTopic[] = [];
  topicsRaw.forEach((g, gi) => {
    const meta = GROUP_META[gi];
    for (const name of g.topics) {
      topics.push({
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        groupId: meta.id,
        groupTh: meta.th,
        name,
        enabled: !disabled.has(name),
        followers: members.filter((m) => m.topics.includes(name)).length,
      });
    }
  });

  const announcements: Announcement[] = [
    { id: "an1", title: "ข่าวรอบเช้าขึ้นแล้ว", body: "สรุปข่าวการเงินรอบ 07:00 พร้อมให้อ่านบนแอปและเว็บ", audience: "all", channels: ["push", "app"], status: "sent", scheduledFor: "2026-12-06T07:05:00+07:00", sentAt: "2026-12-06T07:05:00+07:00" },
    { id: "an2", title: "ทดลอง Pro ฟรี 15 วัน", body: "ปลดล็อก Finance Wrap และข่าวเรียลไทม์ ยกเลิกได้ก่อนคิดเงิน", audience: "free", channels: ["push", "app", "web"], status: "scheduled", scheduledFor: "2026-12-07T11:00:00+07:00", sentAt: null },
    { id: "an3", title: "ปิดปรับปรุงระบบคืนวันอาทิตย์", body: "แอปจะเข้าไม่ได้ประมาณ 20 นาทีหลังเที่ยงคืน", audience: "all", channels: ["app", "web"], status: "draft", scheduledFor: null, sentAt: null },
  ];

  const tickets: Ticket[] = [
    tk("t1", 8, "ถูกตัดเงิน Pro สองครั้ง", "เดือนนี้เห็นยอด 99 บาทสองรายการในแอปธนาคาร", "billing", "open", isoHours(6)),
    tk("t2", 14, "บัญชีถูกระงับทั้งที่ไม่ได้ทำอะไร", "เข้าแอปแล้วขึ้นว่าบัญชีถูกระงับ ขอให้ตรวจให้หน่อย", "account", "pending", isoDays(1, 13, 0)),
    tk("t3", 3, "สรุปข่าวตัวเลขไม่ตรง", "ข่าวหุ้นกลาง-เล็กระบุมูลค่าซื้อขายคนละตัวกับที่เห็นในตลาด", "content", "open", isoHours(20)),
    tk("t4", 21, "เปลี่ยนหัวข้อแล้วไม่ทันรอบเช้า", "เป็นผู้ใช้ฟรี เปลี่ยนหัวข้อเมื่อคืน แต่รอบ 07:00 ยังเป็นหัวข้อเก่า", "account", "resolved", isoDays(2, 8, 0)),
    tk("t5", 11, "ถาม AI แล้วค้างที่กำลังคิด", "กดถามเรื่องค่าเงินแล้วหมุนค้างเกินหนึ่งนาที", "bug", "open", isoHours(4)),
    tk("t6", 27, "อยากได้ใบเสร็จรายปี", "จ่ายรายปีไปแล้ว แต่ยังไม่เห็นใบเสร็จในอีเมล", "billing", "pending", isoDays(1, 9, 30)),
    tk("t7", 16, "การแจ้งเตือนมาถี่เกิน", "ได้พุชข่าวสำคัญมากสามครั้งในสิบนาที", "bug", "resolved", isoDays(3, 19, 0)),
    tk("t8", 5, "ขอความช่วยเหลือเรื่องลบบัญชี", "ต้องการลบบัญชีและข้อมูลถาม AI ทั้งหมด", "account", "open", isoDays(1, 17, 45)),
  ];

  const staffRoles: AdminUser["role"][] = ["admin", "support", "viewer", "admin", "support"];
  for (let i = 0; i < 32; i++) {
    const person = PEOPLE[i % PEOPLE.length];
    admins.push({
      id: `adm_${String(i + 6).padStart(2, "0")}`,
      name: `${person[0]} ${PEOPLE[(i * 3) % PEOPLE.length][1]}`,
      email: `staff.${i + 6}@finquett.test`,
      role: staffRoles[i % staffRoles.length],
      lastSeenAt: isoHours(6 + i * 4),
      status: i % 9 === 0 ? "invited" : "active",
    });
  }
  const comments = ["อ่านง่ายดี", "ตัวเลขยังไม่ชัด", "ใช้ก่อนเข้าประชุมได้", "อยากได้ผลกระทบต่อพอร์ตมากกว่านี้", ""];
  for (let i = 0; i < 140; i++) {
    feedback.push(fb(`fg${i}`, i % 200, i % 5 === 0 ? "down" : "up", comments[i % comments.length], i % 3 === 0 ? "summary" : i % 3 === 1 ? "ask" : "wrap", null, i % 3 === 1 ? "ตลาดวันนี้ควรจับตาอะไร" : null, isoHours(2 + i * 3), i % 4 === 0));
  }
  const auditActions = ["จัดเข้าสล็อตอัตโนมัติ", "แก้หัวข้อข่าว", "เปิดดูสมาชิก", "ปิดคำร้อง", "บันทึกโน้ต"];
  for (let i = 0; i < 70; i++) {
    const actor = admins[i % admins.length];
    audit.push({
      id: `aug${i}`,
      at: isoHours(12 + i * 4),
      actor: actor.name,
      actorRole: actor.role,
      action: auditActions[i % auditActions.length],
      target: i % 2 === 0 ? `ข่าวชุด ${i + 1}` : `สมาชิก m${String((i % 200) + 1).padStart(3, "0")}`,
      detail: "บันทึกจากชุดตัวอย่าง เพื่อให้หน้าบันทึกการทำงานแบ่งหน้าได้",
    });
  }
  const ticketSubjects = ["ตัดเงินซ้ำ", "ข่าวไม่ขึ้นในรอบเช้า", "ถาม AI ไม่ตอบ", "ขอใบเสร็จ", "เปลี่ยนเบอร์โทร", "แจ้งเตือนถี่เกิน"];
  const ticketCats: Ticket["category"][] = ["billing", "content", "bug", "account", "other"];
  const ticketStats: Ticket["status"][] = ["open", "pending", "resolved"];
  for (let i = 0; i < 48; i++) {
    tickets.push(tk(`tg${i}`, i % 200, ticketSubjects[i % ticketSubjects.length], "ข้อความจากผู้ใช้ในชุดตัวอย่าง ใช้ตรวจการแบ่งหน้ารายการคำร้อง", ticketCats[i % ticketCats.length], ticketStats[i % ticketStats.length], isoHours(9 + i * 5)));
  }

  const settings = {
    prices: { monthly: 99, yearly: 790, trialDays: 15 },
    limits: {
      free: { topics: 3, historyDays: 7, askPerDay: 10 },
      pro: { topics: null, historyDays: null, askPerDay: null },
    },
    flags: {
      realtimeNews: true,
      financeWrap: true,
      adsForFree: true,
      askAi: true,
      signupOpen: true,
      maintenanceMode: false,
    },
  };

  return {
    now: ADMIN_NOW_ISO,
    members,
    subscriptions,
    payments,
    daily,
    aiCosts,
    otherCosts,
    categories,
    sources,
    news,
    publications,
    feedback,
    admins,
    audit,
    topics,
    announcements,
    tickets,
    settings,
    kpis,
    alerts,
  };
}

function fb(id: string, memberIndex: number, vote: "up" | "down", comment: string, target: AiFeedback["target"], newsId: string | null, question: string | null, createdAt: string, reviewed: boolean): AiFeedback {
  const person = PEOPLE[memberIndex % PEOPLE.length];
  const related = newsId ? seeds().find((s) => s.id === newsId) : undefined;
  return {
    id,
    memberId: `m${String(memberIndex + 1).padStart(3, "0")}`,
    memberName: `${person[0]} ${person[1]}`,
    vote,
    comment,
    target,
    relatedTitle: related ? related.headline ?? related.title : question ?? "Finance Wrap",
    newsId,
    question,
    model: target === "summary" ? "gpt-4.1-mini" : "gpt-4.1",
    createdAt,
    reviewed,
  };
}

function tk(id: string, memberIndex: number, subject: string, body: string, category: Ticket["category"], status: Ticket["status"], createdAt: string): Ticket {
  const person = PEOPLE[memberIndex % PEOPLE.length];
  return {
    id,
    memberId: `m${String(memberIndex + 1).padStart(3, "0")}`,
    memberName: `${person[0]} ${person[1]}`,
    email: `${person[3]}.${memberIndex + 1}@example.com`,
    subject,
    body,
    category,
    status,
    createdAt,
    updatedAt: createdAt,
  };
}

let cache: AdminSnapshot | null = null;

export function getSnapshot(): AdminSnapshot {
  if (!cache) cache = buildSnapshot();
  return cache;
}

export function usageFor(member: Member): MemberAiUsage[] {
  const n = Number(member.id.replace(/\D/g, "")) || 1;
  const summary = 12 + (n % 28);
  const ask = member.plan === "pro" ? 4 + (n % 10) : n % 4;
  const wrap = member.plan === "pro" ? 2 : 0;
  const plan: Plan = member.plan;
  void plan;
  return [
    { feature: "summary", requests: summary, cost: satang(summary * 0.45) },
    { feature: "ask", requests: ask, cost: satang(ask * 1.8) },
    { feature: "wrap", requests: wrap, cost: satang(wrap * 6.5) },
  ];
}
