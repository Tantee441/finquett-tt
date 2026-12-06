"use client";
// Client-side user state.
// Supabase mode: the server renders the signed-in member's state into <script id="fq-me">
// (components/MeScript.tsx). `load` reads it and `save` updates it and persists the change
// through POST /api/me/state, which applies the business rules (free-topic limit, etc).
// Mock mode (no Supabase env): localStorage, as before.
import { supabaseEnabled } from "@/lib/supabase/env";

const LIVE = supabaseEnabled();
let me: Record<string, unknown> | null | undefined;

function meState(): Record<string, unknown> | null {
  if (me !== undefined) return me;
  if (typeof document === "undefined") return null;
  const el = document.getElementById("fq-me");
  try {
    me = el?.textContent ? (JSON.parse(el.textContent) as Record<string, unknown>) : null;
  } catch {
    me = null;
  }
  return me;
}

/** True when a signed-in member's server state is on the page. */
export function hasServerState() {
  return LIVE && !!meState();
}

/** Persist one key. Resolves with the server's answer (e.g. topics that were actually stored). */
export async function persist(key: string, value: unknown): Promise<Record<string, unknown> | null> {
  if (!hasServerState()) return null;
  try {
    const res = await fetch("/api/me/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value }),
      keepalive: true,
    });
    if (!res.ok) return null;
    const out = (await res.json()) as Record<string, unknown>;
    const st = meState();
    if (st && out.state && typeof out.state === "object") Object.assign(st, out.state);
    return out;
  } catch {
    return null;
  }
}

const COOKIE_KEYS: Record<string, string> = { fq_nick: "nick", fq_registered: "registered", fq_lang: "lang" };

/** Cookies shared by finquett.com, app. and backoffice. (the language choice follows you across them). */
const SHARED = new Set(["fq_lang"]);

export function setCookie(name: string, value: string, maxAge = 60 * 60 * 24 * 365) {
  const host = location.hostname;
  const parent = host === "finquett.com" || host.endsWith(".finquett.com") ? "finquett.com" : null;
  if (SHARED.has(name) && parent) {
    document.cookie = `${name}=; path=/; max-age=0`; // drop an older host-only copy
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; domain=.${parent}; max-age=${maxAge}; samesite=lax`;
  } else {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`;
  }
  const k = COOKIE_KEYS[name];
  if (k && hasServerState()) {
    meState()![k] = value;
    void persist(k, value);
  }
}

export function readCookie(name: string) {
  const k = COOKIE_KEYS[name];
  const st = hasServerState() ? meState() : null;
  if (k && st && st[k] != null) return String(st[k]);
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export function load<T>(key: string, fallback: T): T {
  const st = hasServerState() ? meState() : null;
  if (st) return key in st && st[key] != null ? (st[key] as T) : fallback;
  try {
    const raw = localStorage.getItem(`fq_${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown) {
  const st = hasServerState() ? meState() : null;
  if (st) {
    st[key] = value;
    void persist(key, value);
    return;
  }
  try {
    localStorage.setItem(`fq_${key}`, JSON.stringify(value));
  } catch {
    /* storage full or blocked: ignore in the mock */
  }
}

export const DEFAULT_TOPICS = ["Central Banking", "Stock Market", "Digital Assets & Crypto"];

/** Mock-mode seed: what a returning demo user has liked / saved. Unused with Supabase. */
export const DEMO_LIKED = ["fed-minutes-nov", "stablecoin-thb", "asia-cb"];
export const DEMO_SAVED = ["bank-stocks-mlr", "asia-cb", "regional-stablecoin", "foreign-selling"];
