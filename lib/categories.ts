/** The 8 big news categories members follow (ids match news_categories.id). Free plan: 3. */
export const CATEGORIES = [
  { id: "banking", en: "Banking & Money System", th: "ธนาคารและระบบการเงิน" },
  { id: "credit", en: "Credit & Financing", th: "สินเชื่อและการระดมทุน" },
  { id: "markets", en: "Capital Markets & Investment", th: "ตลาดทุนและการลงทุน" },
  { id: "trade", en: "International Finance & Trade", th: "การเงินระหว่างประเทศและการค้า" },
  { id: "corporate", en: "Business & Corporate Finance", th: "การเงินธุรกิจ" },
  { id: "insurance", en: "Insurance & Risk", th: "ประกันภัยและความเสี่ยง" },
  { id: "personal", en: "Personal & Consumer Finance", th: "การเงินส่วนบุคคล" },
  { id: "economy", en: "Economy, Regulation & Infrastructure", th: "เศรษฐกิจและกฎระเบียบ" },
] as const;

export const CATEGORY_IDS: string[] = CATEGORIES.map((c) => c.id);

/** Short chip labels for the home filter. */
const SHORT: Record<string, { en: string; th: string }> = {
  banking: { en: "Banking", th: "ธนาคาร" },
  credit: { en: "Credit", th: "สินเชื่อ" },
  markets: { en: "Markets", th: "ตลาดทุน" },
  trade: { en: "Global & Trade", th: "ต่างประเทศ" },
  corporate: { en: "Business", th: "ธุรกิจ" },
  insurance: { en: "Insurance", th: "ประกัน" },
  personal: { en: "Personal", th: "เงินส่วนตัว" },
  economy: { en: "Economy", th: "เศรษฐกิจ" },
};

export function categoryLabel(id: string, lang: "th" | "en", short = false) {
  if (short && SHORT[id]) return SHORT[id][lang];
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c[lang] : id;
}
