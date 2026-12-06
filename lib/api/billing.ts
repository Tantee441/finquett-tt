/**
 * Billing — mock adapter (HANDOFF §13). Same shape the real backend will expose.
 *
 * Current product: Pro is bought and cancelled on the Finquett website.
 * Stripe (THB) takes payment — card subscriptions with `trial_period_days: 15`,
 * PromptPay via `collection_method: 'send_invoice'`. Cancellation is on the
 * Finquett account page, which tells Stripe to stop renewal. App Store and
 * Google Play are not a sales channel yet; they are only a possible future
 * path, and those subscribers would cancel in the store. Only webhooks may
 * grant or remove Pro. Here the "server" is a cookie (`fq_sub`) written by
 * the route handlers in app/api/billing so every screen can be tried end to end.
 */
import { TH_MONTHS_SHORT } from "@/lib/format";

export type Store = "stripe" | "app_store" | "play_store";
export type SubStatus = "trialing" | "active" | "past_due" | "canceled" | "expired" | "pending";
export type PlanId = "pro_monthly" | "pro_yearly";
export type PayMethod = "card" | "promptpay";

export interface Subscription {
  id: string;
  userId: string;
  store: Store;
  storeRef: string;
  plan: PlanId;
  status: SubStatus;
  collection: "auto" | "invoice";
  trialEndsAt?: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  /** Mock-only display fields (Stripe returns these from the PaymentMethod / Customer). */
  card?: { brand: string; last4: string; exp: string };
  email?: string;
  /** Billing-cycle change scheduled for the next period. */
  nextPlan?: PlanId;
  startedAt: string;
}

export interface TaxProfile {
  userId: string;
  name: string;
  taxId: string;
  branch: "head" | string;
  address: string;
}

export interface Invoice {
  id: string;
  date: string;
  label: string;
  amount: number;
  status: "paid" | "open" | "upcoming";
  pdfUrl?: string;
}

export const PRICE: Record<PlanId, number> = { pro_monthly: 99, pro_yearly: 790 };
export const TRIAL_DAYS = 15;
export const GRACE_DAYS = 3;
export const SUB_COOKIE = "fq_sub";
export const TRIAL_USED_COOKIE = "fq_trial_used";

export const PLAN_NAME: Record<PlanId, string> = { pro_monthly: "รายเดือน", pro_yearly: "รายปี" };
export const PLAN_PER: Record<PlanId, string> = { pro_monthly: "บาท/เดือน", pro_yearly: "บาท/ปี" };
export const STORE_NAME: Record<Store, string> = { stripe: "เว็บ (Stripe)", app_store: "App Store", play_store: "Google Play" };

export function planFromParam(v?: string | null): PlanId {
  return v === "month" || v === "pro_monthly" ? "pro_monthly" : "pro_yearly";
}

/** 21 ธ.ค. 2569 (Buddhist year, Bangkok calendar day). */
export function thaiDate(d: Date | string) {
  const x = new Date(new Date(d).getTime() + 7 * 3600_000);
  return `${x.getUTCDate()} ${TH_MONTHS_SHORT[x.getUTCMonth()]} ${x.getUTCFullYear() + 543}`;
}

/** 6 – 21 ธ.ค. 2569, or 28 ธ.ค. 2569 – 12 ม.ค. 2570 across months. */
export function thaiRange(a: Date | string, b: Date | string) {
  const A = thaiDate(a).split(" ");
  const B = thaiDate(b);
  const Bp = B.split(" ");
  if (A[1] === Bp[1] && A[2] === Bp[2]) return `${A[0]} – ${B}`;
  return `${thaiDate(a)} – ${B}`;
}

export function addDays(d: Date | string, n: number) {
  return new Date(new Date(d).getTime() + n * 86400_000);
}

export function addPeriod(d: Date | string, plan: PlanId) {
  const x = new Date(d);
  if (plan === "pro_yearly") x.setUTCFullYear(x.getUTCFullYear() + 1);
  else x.setUTCMonth(x.getUTCMonth() + 1);
  return x;
}

export function trialWindow(now = new Date()) {
  return { start: now, end: addDays(now, TRIAL_DAYS) };
}

/** Prices include 7% VAT (to be confirmed, §13.3). */
export function vatOf(price: number) {
  return Math.round(((price * 7) / 107) * 100) / 100;
}

export function baht(n: number) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function isProActive(s: Subscription | null, now = new Date()) {
  if (!s) return false;
  const live = s.status === "trialing" || s.status === "active" || s.status === "past_due";
  return live && new Date(s.currentPeriodEnd) > now;
}

export function parseSub(raw?: string): Subscription | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(decodeURIComponent(raw)) as Subscription;
    return s && s.id && s.plan ? s : null;
  } catch {
    return null;
  }
}

export function encodeSub(s: Subscription) {
  return encodeURIComponent(JSON.stringify(s));
}

/** Invoice number shown to people: INV-<พ.ศ.>-<6 digits>. */
export function invoiceNo(s: Subscription) {
  const y = new Date(s.trialEndsAt ?? s.currentPeriodEnd).getUTCFullYear() + 543;
  const n = (parseInt(s.id.replace(/\D/g, "").slice(-6) || "123", 10) % 1_000_000).toString().padStart(6, "0");
  return `INV-${y}-${n}`;
}

/** Next charge / invoice date: end of trial, otherwise end of the current period. */
export function nextBillingDate(s: Subscription) {
  return s.status === "trialing" && s.trialEndsAt ? s.trialEndsAt : s.currentPeriodEnd;
}

export function invoicesFor(s: Subscription): Invoice[] {
  const due = nextBillingDate(s);
  const plan = s.nextPlan ?? s.plan;
  const list: Invoice[] = [];
  if (!s.cancelAtPeriodEnd) {
    list.push({
      id: invoiceNo(s),
      date: due,
      label: `Pro ${PLAN_NAME[plan]} ${thaiRange(due, addDays(addPeriod(due, plan), -1))}`,
      amount: PRICE[plan],
      status: "upcoming",
    });
  }
  if (s.trialEndsAt) {
    list.push({ id: `${s.id}-trial`, date: s.startedAt, label: `เริ่มทดลองใช้ฟรี ${TRIAL_DAYS} วัน`, amount: 0, status: "paid", pdfUrl: "#receipt" });
  }
  return list;
}

/** Stripe test cards: 4000 0000 0000 0002 is declined, like Stripe's own test mode. */
export const DECLINE_CARD = "4000000000000002";

export type CheckoutInput = {
  plan: PlanId;
  method: PayMethod;
  email: string;
  consent: boolean;
  trialUsed: boolean;
  card?: { number: string; exp: string; cvc: string; name: string };
  tax?: TaxProfile | null;
};

export type CheckoutResult =
  | { ok: true; sub: Subscription; invoiceId?: string }
  | { ok: false; code: "card_declined" | "invalid"; message: string; field?: string };

const luhn = (n: string) => {
  let sum = 0;
  for (let i = 0; i < n.length; i++) {
    let d = +n[n.length - 1 - i];
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  }
  return sum % 10 === 0;
};

/** Mock of "create Stripe subscription" — validates like the Payment Element would. */
export function mockCheckout(input: CheckoutInput, userId: string, now = new Date()): CheckoutResult {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return { ok: false, code: "invalid", field: "email", message: "ใส่อีเมลให้ถูกต้อง เช่น you@example.com" };
  if (!input.consent) return { ok: false, code: "invalid", field: "consent", message: "ติ๊กยอมรับเงื่อนไขก่อนดำเนินการต่อ" };
  if (input.tax) {
    if (!input.tax.name.trim()) return { ok: false, code: "invalid", field: "taxName", message: "ใส่ชื่อบุคคลหรือบริษัท" };
    if (!/^\d{13}$/.test(input.tax.taxId)) return { ok: false, code: "invalid", field: "taxId", message: "เลขผู้เสียภาษีต้องมี 13 หลัก" };
    if (!input.tax.address.trim()) return { ok: false, code: "invalid", field: "taxAddress", message: "ใส่ที่อยู่สำหรับใบกำกับภาษี" };
  }
  let card: Subscription["card"];
  if (input.method === "card") {
    const c = input.card;
    const num = (c?.number ?? "").replace(/\D/g, "");
    if (num.length < 13 || !luhn(num)) return { ok: false, code: "invalid", field: "cardNumber", message: "หมายเลขบัตรไม่ถูกต้อง" };
    const m = (c?.exp ?? "").replace(/\s/g, "").match(/^(\d{2})\/(\d{2})$/);
    if (!m || +m[1] < 1 || +m[1] > 12) return { ok: false, code: "invalid", field: "cardExp", message: "ใส่วันหมดอายุแบบ MM / YY" };
    const expEnd = new Date(Date.UTC(2000 + +m[2], +m[1], 1));
    if (expEnd <= now) return { ok: false, code: "invalid", field: "cardExp", message: "บัตรใบนี้หมดอายุแล้ว" };
    if (!/^\d{3,4}$/.test(c?.cvc ?? "")) return { ok: false, code: "invalid", field: "cardCvc", message: "CVC ต้องเป็นตัวเลข 3–4 หลัก" };
    if (num === DECLINE_CARD) return { ok: false, code: "card_declined", message: "ธนาคารไม่อนุมัติรายการนี้ ลองบัตรใบอื่น หรือเปลี่ยนไปใช้ PromptPay ยังไม่มีการตัดเงิน" };
    const brand = num.startsWith("4") ? "Visa" : /^5[1-5]|^2[2-7]/.test(num) ? "Mastercard" : num.startsWith("35") ? "JCB" : "บัตร";
    card = { brand, last4: num.slice(-4), exp: `${m[1]}/${m[2]}` };
  }
  const trial = !input.trialUsed;
  const end = trial ? addDays(now, TRIAL_DAYS) : addPeriod(now, input.plan);
  const id = `sub_${now.getTime().toString(36)}${Math.floor(now.getTime() % 1000).toString().padStart(3, "0")}`;
  const sub: Subscription = {
    id,
    userId,
    store: "stripe",
    storeRef: id,
    plan: input.plan,
    status: trial ? "trialing" : input.method === "promptpay" ? "pending" : "active",
    collection: input.method === "card" ? "auto" : "invoice",
    trialEndsAt: trial ? end.toISOString() : undefined,
    currentPeriodEnd: end.toISOString(),
    cancelAtPeriodEnd: false,
    card,
    email: input.email,
    startedAt: now.toISOString(),
  };
  // PromptPay without a trial: the first invoice is due now, so send people straight to the QR.
  return { ok: true, sub, invoiceId: !trial && input.method === "promptpay" ? invoiceNo(sub) : undefined };
}

/** Pro users from before billing existed (or the old test switch) get a demo card subscription. */
export function demoSub(userId: string, now = new Date(), store: Store = "stripe"): Subscription {
  const start = addDays(now, -3);
  const end = addDays(start, TRIAL_DAYS);
  return {
    id: "sub_demo000123",
    userId,
    store,
    storeRef: store === "stripe" ? "sub_demo000123" : "demo-store-ref",
    plan: "pro_yearly",
    status: "trialing",
    collection: "auto",
    trialEndsAt: end.toISOString(),
    currentPeriodEnd: end.toISOString(),
    cancelAtPeriodEnd: false,
    card: store === "stripe" ? { brand: "Visa", last4: "4242", exp: "08/28" } : undefined,
    email: "ton@example.com",
    startedAt: start.toISOString(),
  };
}
