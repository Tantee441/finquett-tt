/** Public policy routes. Slugs match `content/policies/<file>`. */
export const POLICIES = [
  { slug: "privacy", file: "privacy.md", href: "/privacy", label: "นโยบายความเป็นส่วนตัว" },
  { slug: "cookies", file: "cookies.md", href: "/cookies", label: "นโยบายคุกกี้" },
  { slug: "terms", file: "terms.md", href: "/terms", label: "ข้อกำหนดการใช้งาน" },
  { slug: "refund", file: "refund.md", href: "/refund", label: "การชำระเงินและการคืนเงิน" },
  { slug: "disclaimer", file: "disclaimer.md", href: "/disclaimer", label: "ไม่ใช่คำแนะนำการลงทุน" },
  { slug: "ai-disclaimer", file: "ai-disclaimer.md", href: "/ai-disclaimer", label: "สรุปข่าวที่สร้างโดย AI" },
  { slug: "advertising", file: "advertising.md", href: "/advertising", label: "นโยบายโฆษณา" },
] as const;

export type PolicySlug = (typeof POLICIES)[number]["slug"];

export function policyBySlug(slug: string): (typeof POLICIES)[number] | undefined {
  return POLICIES.find((item) => item.slug === slug);
}
