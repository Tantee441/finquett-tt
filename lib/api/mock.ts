// Mock adapter: reads data/*.json + fixtures from the design files. Replace with a Supabase adapter later.
import sample from "@/data/sample-news.json";
import topicsRaw from "@/data/topics.json";
import { CATEGORY_IDS } from "@/lib/categories";
import type { MarketQuote, NewsItem, NotificationItem, Plan, Round, TopicGroup } from "./types";
import { WRAPS, type WrapData } from "@/lib/wraps";

const GROUP_TH = [
  "ธนาคารและระบบการเงิน",
  "สินเชื่อและการระดมทุน",
  "ตลาดทุนและการลงทุน",
  "การเงินระหว่างประเทศและการค้า",
  "การเงินธุรกิจ",
  "ประกันภัยและความเสี่ยง",
  "การเงินส่วนบุคคล",
  "เศรษฐกิจและกฎระเบียบ",
];

// One-line teasers (from DHome / DNews) for items the sample file leaves short.
const TEASERS: Record<string, string> = {
  "fed-minutes-nov": "Fed ยังรอข้อมูลเงินเฟ้อเพิ่ม ก่อนตัดสินใจลดดอกเบี้ยรอบถัดไป",
  "stablecoin-thb": "หน่วยงานกำกับวางแนวทาง Stablecoin เงินบาท รับฟังถึงสิ้นเดือน",
  "set-afternoon": "SET ปิดบวก 0.84% แรงซื้อกลับในหุ้นใหญ่ช่วงท้ายตลาด",
  "mlr-cut": "ธนาคารใหญ่ 3 แห่งประกาศลด MLR มีผลสัปดาห์หน้า",
  "asia-cb": "หลายประเทศในเอเชียคงดอกเบี้ย หลังค่าเงินภูมิภาคอ่อนค่าต่อเนื่อง",
  "bank-stocks-mlr": "นักวิเคราะห์ชี้ส่วนต่างดอกเบี้ยของธนาคารอาจแคบลงในปีหน้า",
  "regional-stablecoin": "ธนาคารหลายแห่งทดลองโอนเงินข้ามประเทศด้วย Stablecoin",
  "us-services-cpi": "เงินเฟ้อหมวดบริการสูงกว่าคาด ตลาดลดคาดการณ์การลดดอกเบี้ย",
  "foreign-selling": "ต่างชาติขายสุทธิหุ้นไทยต่อเนื่องเป็นวันที่ 3",
};

const groupOf = (topic: string) => CATEGORY_IDS[topicsRaw.findIndex((g) => g.topics.includes(topic))];
const ALL = (sample.news as unknown as NewsItem[]).map((n, i) => ({
  ...n,
  group: groupOf(n.category),
  teaser: TEASERS[n.id] ?? n.title,
  readMinutes: n.readMinutes ?? 3,
  minutesAgo: [42, 58, 75, 96, 640, 690, 720, 1400, 1460][i] ?? 60,
}));

/** Remove Pro-only content for free users, keep counts for the ProLock copy. */
function forPlan(n: NewsItem, plan: Plan): NewsItem {
  const counts = n.pro ? { facts: n.pro.facts.length, timeline: n.pro.timeline.length } : { facts: 6, timeline: 5 };
  if (plan === "pro") return { ...n, proCounts: counts };
  return { ...n, pro: null, proCounts: counts };
}

/** A complete story for every id: items without full content borrow the structure of the first item. */
function complete(n: NewsItem): NewsItem {
  if (n.summary) return n;
  const base = ALL[0];
  return {
    ...base,
    ...n,
    summary: [{ text: n.teaser ?? n.title, refs: [1] }, ...(base.summary ?? []).slice(1, 2)],
    keyPoints: base.keyPoints,
    sources: base.sources,
    pro: base.pro,
  };
}

export const api = {
  async getRounds(): Promise<Round[]> {
    return sample.rounds as Round[];
  },
  async getLatestRound(): Promise<Round> {
    return sample.rounds[0] as Round;
  },
  async getNews(opts: { round?: Round; category?: string; query?: string; plan: Plan; topics?: string[]; ids?: string[] }): Promise<NewsItem[]> {
    let list = ALL;
    if (opts.ids) list = list.filter((n) => opts.ids!.includes(n.id));
    if (opts.round) list = list.filter((n) => n.round.date === opts.round!.date && n.round.slot === opts.round!.slot);
    if (opts.category && opts.category !== "all") list = list.filter((n) => n.category === opts.category);
    if (opts.query) {
      const q = opts.query.toLowerCase();
      list = list.filter((n) => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q));
    }
    return list.map((n) => forPlan(n, opts.plan));
  },
  async getStory(id: string, plan: Plan): Promise<NewsItem | null> {
    const n = ALL.find((x) => x.id === id);
    return n ? forPlan(complete(n), plan) : null;
  },
  async getRelated(id: string, plan: Plan, limit = 3): Promise<NewsItem[]> {
    const n = ALL.find((x) => x.id === id);
    return ALL.filter((x) => x.id !== id && (!n || x.category === n.category || x.importance >= 2))
      .slice(0, limit)
      .map((x) => forPlan(x, plan));
  },
  async getMarket(): Promise<MarketQuote[]> {
    return sample.market;
  },
  async getTopicGroups(): Promise<TopicGroup[]> {
    return topicsRaw.map((g, i) => ({ id: CATEGORY_IDS[i] ?? g.group, group: g.group, th: GROUP_TH[i] ?? g.group, topics: g.topics }));
  },
  async getBrief(round: Round, plan: Plan) {
    const news = await this.getNews({ round, plan });
    return {
      title: "ดอกเบี้ยยังเป็นเรื่องหลักของวันนี้",
      body: "ธนาคารกลางเอเชียชะลอการลดดอกเบี้ย Fed ยังไม่รีบลดเพิ่ม และ Stablecoin เงินบาทเริ่มชัดขึ้น อ่านสรุปทั้งรอบได้ในไม่กี่นาที",
      storyId: news[0]?.id ?? null,
      count: 15,
    };
  },
  async getDayCounts(_topics?: string[]): Promise<{ counts: Record<string, number>; today: string } | null> {
    return null;
  },
  async getWrap(period: "weekly" | "monthly"): Promise<WrapData | null> {
    return WRAPS[period];
  },
  async getNotifications(_userId: string): Promise<NotificationItem[] | null> {
    return null; // the notifications screen keeps its design fixtures in mock mode
  },
};

export type Api = typeof api;
