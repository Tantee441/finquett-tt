import type { AdminRole, AiFeature, AnnouncementStatus, BillingCycle, Channel, MemberStatus, NewsStatus, PaymentMethod, PaymentStatus, PermRow, Plan, Platform, SourceHealth, SubStatus, TicketCategory, TicketStatus } from "./types";

export const PLAN_LABEL: Record<Plan, string> = { free: "Free", pro: "Pro" };
export const MEMBER_STATUS_LABEL: Record<MemberStatus, string> = { active: "ใช้งาน", suspended: "ระงับ" };
export const PLATFORM_LABEL: Record<Platform, string> = { ios: "iOS", android: "Android", web: "เว็บ" };
export const CYCLE_LABEL: Record<BillingCycle, string> = { monthly: "รายเดือน", yearly: "รายปี" };
export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = { success: "สำเร็จ", failed: "ไม่สำเร็จ", refunded: "คืนเงิน" };
export const METHOD_LABEL: Record<PaymentMethod, string> = { card: "บัตร", promptpay: "พร้อมเพย์", apple: "App Store", google: "Google Play" };
export const SUB_STATUS_LABEL: Record<SubStatus, string> = { trial: "ทดลองใช้", active: "ต่ออายุอยู่", cancelled: "ยกเลิกแล้ว", past_due: "ค้างชำระ" };

/** Default automatic path. Review is not a step. */
export const NEWS_FLOW: NewsStatus[] = ["fetched", "summarized", "scheduled", "published"];

export const NEWS_STATUS_LABEL: Record<NewsStatus, string> = {
  fetched: "ดึงเข้ามาแล้ว",
  summarized: "รอเข้าสล็อต",
  scheduled: "ตั้งเวลาแล้ว",
  published: "เผยแพร่แล้ว",
  summary_failed: "สรุปไม่สำเร็จ",
  needs_review: "รอตรวจ",
  hidden: "ซ่อนแล้ว",
};

export const NEWS_STATUS_HINT: Record<NewsStatus, string> = {
  fetched: "รอให้ AI สรุป แล้วจะเข้าสล็อตเอง",
  summarized: "สรุปแล้ว รอจัดเข้าสล็อตถัดไปของหมวด",
  scheduled: "อยู่ในสล็อต รอถึงเวลาเผยแพร่",
  published: "ขึ้นเว็บและแอปแล้ว",
  summary_failed: "AI สรุปไม่ได้ ต้องให้คนช่วยหรือสั่งสรุปใหม่",
  needs_review: "หมวดหรือแหล่งข่าวนี้เปิดบังคับตรวจ",
  hidden: "ถูกดึงออกจากเว็บและแอป",
};

export const CHANNEL_LABEL: Record<Channel, string> = { web: "เว็บ", app: "แอป", push: "แจ้งเตือน" };
export const SOURCE_HEALTH_LABEL: Record<SourceHealth, string> = { ok: "ปกติ", error: "ดึงไม่ได้", paused: "หยุดชั่วคราว", blocked: "บล็อกแล้ว" };
export const FEATURE_LABEL: Record<AiFeature, string> = { summary: "สรุปข่าว", ask: "ถาม AI", wrap: "Finance Wrap", analysis: "วิเคราะห์ Pro" };
export const ROLE_LABEL: Record<AdminRole, string> = { super: "Super Admin", admin: "Admin", support: "Support", viewer: "Viewer" };
export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = { open: "เปิดอยู่", pending: "รอผู้ใช้", resolved: "ปิดแล้ว" };
export const TICKET_CATEGORY_LABEL: Record<TicketCategory, string> = {
  billing: "การชำระเงิน",
  account: "บัญชี",
  content: "เนื้อหาข่าว",
  bug: "บั๊ก",
  other: "อื่น ๆ",
};
export const ANNOUNCE_STATUS_LABEL: Record<AnnouncementStatus, string> = { draft: "ฉบับร่าง", scheduled: "ตั้งเวลา", sent: "ส่งแล้ว" };

export const ROLE_ORDER: AdminRole[] = ["super", "admin", "support", "viewer"];

export const PERMISSIONS: PermRow[] = [
  { key: "dashboard", label: "แดชบอร์ด", levels: { super: "edit", admin: "view", support: "view", viewer: "view" } },
  { key: "members", label: "สมาชิก", levels: { super: "edit", admin: "edit", support: "view", viewer: "view" } },
  { key: "payments", label: "การชำระเงิน", levels: { super: "edit", admin: "view", support: "none", viewer: "view" } },
  { key: "costs", label: "ต้นทุน", levels: { super: "edit", admin: "view", support: "none", viewer: "none" } },
  { key: "news", label: "คิวข่าวและเผยแพร่", levels: { super: "edit", admin: "edit", support: "view", viewer: "view" } },
  { key: "feedback", label: "ความเห็น AI", levels: { super: "edit", admin: "edit", support: "edit", viewer: "view" } },
  { key: "admins", label: "ผู้ดูแลระบบ", levels: { super: "edit", admin: "none", support: "none", viewer: "none" } },
  { key: "audit", label: "บันทึกการทำงาน", levels: { super: "view", admin: "view", support: "none", viewer: "none" } },
  { key: "topics", label: "หัวข้อ", levels: { super: "edit", admin: "edit", support: "none", viewer: "view" } },
  { key: "announce", label: "ประกาศ", levels: { super: "edit", admin: "edit", support: "none", viewer: "none" } },
  { key: "support", label: "คำร้องเรียน", levels: { super: "edit", admin: "edit", support: "edit", viewer: "view" } },
  { key: "settings", label: "ตั้งค่าระบบ", levels: { super: "edit", admin: "view", support: "none", viewer: "none" } },
];

export const PERM_LABEL = { edit: "จัดการ", view: "ดูอย่างเดียว", none: "ไม่มีสิทธิ์" } as const;

export function toneForNews(status: NewsStatus) {
  if (status === "published") return "good";
  if (status === "summary_failed") return "bad";
  if (status === "scheduled" || status === "needs_review") return "warn";
  if (status === "hidden") return "muted";
  return "info";
}
