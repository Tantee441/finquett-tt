import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { asLang, LANG_COOKIE, LANG_HEADER, makeT, type Lang, type T } from "./i18n";
import { supabaseEnabled } from "./supabase/env";

/**
 * Language for this request: a forced route language (/en landing, set by middleware), then the
 * fq_lang cookie (the latest explicit choice), then the signed-in member's saved language, then Thai.
 */
export const getLang = cache(async (): Promise<Lang> => {
  if (process.env.PREVIEW_EXPORT === "1") return "th";
  const forced = asLang((await headers()).get(LANG_HEADER));
  if (forced) return forced;
  const fromCookie = asLang((await cookies()).get(LANG_COOKIE)?.value);
  if (fromCookie) return fromCookie;
  if (supabaseEnabled()) {
    const { currentProfile } = await import("./server/user");
    const p = await currentProfile();
    if (p?.language) return p.language;
  }
  return "th";
});

export async function getT(): Promise<T> {
  return makeT(await getLang());
}
