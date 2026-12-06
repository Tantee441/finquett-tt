/**
 * Thai / English. Copy lives next to the code as pairs: t("ไทย", "English").
 * Server components: `const t = await getT()` (lib/lang-server.ts).
 * Client components: `const t = useT()` (components/LangProvider.tsx).
 * Thai is the default; the choice is the fq_lang cookie, kept on the member's profile too.
 */
export type Lang = "th" | "en";
export type T = (th: string, en: string) => string;

export const LANG_COOKIE = "fq_lang";
export const LANG_HEADER = "x-fq-lang";

export function asLang(v: unknown): Lang | null {
  return v === "en" ? "en" : v === "th" ? "th" : null;
}

export function makeT(lang: Lang): T {
  return (th, en) => (lang === "en" ? en : th);
}
