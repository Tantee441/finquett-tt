import raw from "@/data/landing-content.json";
import rawEn from "@/data/landing-content.en.json";
import type { Lang } from "./i18n";

export type Importance = "สำคัญมาก" | "สำคัญปานกลาง" | "สำคัญน้อย";

export const content = raw as typeof raw;

/** Landing copy in the given language (data/landing-content.en.json mirrors the Thai file). */
export function contentFor(lang: Lang): typeof raw {
  return lang === "en" ? (rawEn as unknown as typeof raw) : content;
}

/** Importance label → level 1–3 (low → high) */
export function importanceLevel(label: string): 1 | 2 | 3 {
  if (label === "สำคัญมาก" || label === "High") return 3;
  if (label === "สำคัญปานกลาง" || label === "Medium") return 2;
  return 1;
}

/** Screens shown in the feature switcher, in the order of content.features */
export const featureScreens = [
  "/landing/feat-summary.png",
  "/landing/feat-news.png",
  "/landing/feat-ai.png",
  "/landing/feat-wrap.png",
];

export const LOGIN_HREF = "/login";
export const PAYWALL_HREF = "/pro";
