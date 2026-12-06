"use client";
// Browser-side mock persistence until Supabase is connected (HANDOFF §2).

export function setCookie(name: string, value: string, maxAge = 60 * 60 * 24 * 365) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
}

export function readCookie(name: string) {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`fq_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(`fq_${key}`, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore in the mock */
  }
}

export const DEFAULT_TOPICS = ["Central Banking", "Stock Market", "Digital Assets & Crypto"];

/** Demo seed until Supabase: what a returning user has liked / saved. */
export const DEMO_LIKED = ["fed-minutes-nov", "stablecoin-thb", "asia-cb"];
export const DEMO_SAVED = ["bank-stocks-mlr", "asia-cb", "regional-stablecoin", "foreign-selling"];
