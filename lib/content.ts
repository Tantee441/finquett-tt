import raw from "@/data/landing-content.json";

export type Importance = "สำคัญมาก" | "สำคัญปานกลาง" | "สำคัญน้อย";

export const content = raw as typeof raw;

/** Importance label → level 1–3 (low → high) */
export function importanceLevel(label: string): 1 | 2 | 3 {
  if (label === "สำคัญมาก") return 3;
  if (label === "สำคัญปานกลาง") return 2;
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
export const PAYWALL_HREF = "/login?next=/paywall";
