"use client";
import { usePathname, useRouter } from "next/navigation";
import { Segmented } from "@/components/ui/Chips";
import { setCookie } from "@/lib/client-store";
import { useLang } from "@/components/LangProvider";
import type { Lang } from "@/lib/i18n";

/** Switch the site language: remembers the choice (cookie + profile) and re-renders in it. */
export function useSetLang() {
  const router = useRouter();
  const path = usePathname();
  return (k: Lang) => {
    setCookie("fq_lang", k);
    // The website has its own English address.
    if (path === "/" && k === "en") return router.push("/en");
    if (path === "/en" && k === "th") return router.push("/");
    router.refresh();
  };
}

/** ไทย / EN switch. `compact` is the small pill used in the website header. */
export function LangSwitch({ compact = false }: { compact?: boolean }) {
  const lang = useLang();
  const setLang = useSetLang();
  if (compact)
    return (
      <div role="group" aria-label="ภาษา / Language" style={{ display: "flex", gap: 2, padding: 3, borderRadius: 999, background: "rgba(15,27,51,.06)", flex: "none" }}>
        {(["th", "en"] as const).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={lang === k}
            onClick={() => setLang(k)}
            style={{ height: 30, minWidth: 40, padding: "0 9px", border: 0, borderRadius: 999, font: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer", ...(lang === k ? { background: "#233C78", color: "#FFFFFF" } : { background: "transparent", color: "#5B6476" }) }}
          >
            {k === "th" ? "ไทย" : "EN"}
          </button>
        ))}
      </div>
    );
  return (
    <Segmented
      label="ภาษา / Language"
      value={lang}
      onChange={(k) => setLang(k as Lang)}
      options={[
        { key: "th", label: "ไทย" },
        { key: "en", label: "EN" },
      ]}
    />
  );
}
