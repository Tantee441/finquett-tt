/**
 * Cookie consent for FINQUETT (PDPA).
 *
 * Necessary cookies are always allowed. Analytics and marketing stay off
 * until the visitor chooses. Version mismatches are treated as "no choice"
 * so the banner is shown again.
 *
 * Gate any future analytics or advertising script with `hasConsent` before
 * injecting it. This app does not load those scripts.
 *
 * @example
 * if (hasConsent("analytics")) loadAnalytics();
 */

export const CONSENT_VERSION = "1";
export const CONSENT_KEY = "fq_consent";
/** One year. The cookie policy still has a placeholder for the published duration. */
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365;

export type ConsentCategory = "necessary" | "analytics" | "marketing";

export type ConsentRecord = {
  v: string;
  analytics: boolean;
  marketing: boolean;
  ts: string;
};

export type ConsentChoice = { analytics: boolean; marketing: boolean };

const CONSENT_COOKIE_RE = /(?:^|; )fq_consent=([^;]*)/;

export function parseConsent(raw: string | null): ConsentRecord | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<ConsentRecord>;
    if (data.v !== CONSENT_VERSION) return null;
    if (typeof data.analytics !== "boolean" || typeof data.marketing !== "boolean") return null;
    if (typeof data.ts !== "string") return null;
    return { v: CONSENT_VERSION, analytics: data.analytics, marketing: data.marketing, ts: data.ts };
  } catch {
    return null;
  }
}

export function consentAllows(record: ConsentRecord | null, category: ConsentCategory): boolean {
  if (category === "necessary") return true;
  if (!record) return false;
  return category === "analytics" ? record.analytics : record.marketing;
}

function readCookie(): string | null {
  const match = CONSENT_COOKIE_RE.exec(document.cookie);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

/** Stored choice, or null when the visitor has not chosen (or the version changed). */
export function readConsent(): ConsentRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = parseConsent(localStorage.getItem(CONSENT_KEY));
    if (stored) return stored;
  } catch {
    /* private mode */
  }
  return parseConsent(readCookie());
}

export function writeConsent(choice: ConsentChoice): ConsentRecord {
  const record: ConsentRecord = {
    v: CONSENT_VERSION,
    analytics: choice.analytics,
    marketing: choice.marketing,
    ts: new Date().toISOString(),
  };
  const raw = JSON.stringify(record);
  try {
    localStorage.setItem(CONSENT_KEY, raw);
  } catch {
    /* private mode: the cookie below still records the choice */
  }
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_KEY}=${encodeURIComponent(raw)}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event("fq-consent-change"));
  return record;
}

/**
 * Whether the visitor allowed this category.
 * Necessary is always true. Analytics and marketing are false until a choice
 * with this version is stored. Safe to call from non-React code.
 */
export function hasConsent(category: ConsentCategory): boolean {
  return consentAllows(readConsent(), category);
}
