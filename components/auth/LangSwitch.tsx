"use client";
import { useEffect, useState } from "react";
import { Segmented } from "@/components/ui/Chips";

/** ไทย / EN switch. Stores the choice; English copy comes with i18n later (HANDOFF §2). */
export function LangSwitch() {
  const [lang, setLang] = useState("th");
  useEffect(() => {
    const m = document.cookie.match(/(?:^|; )fq_lang=(th|en)/);
    if (m) setLang(m[1]);
  }, []);
  return (
    <Segmented
      label="ภาษา"
      value={lang}
      onChange={(k) => {
        setLang(k);
        document.cookie = `fq_lang=${k}; path=/; max-age=31536000; samesite=lax`;
      }}
      options={[
        { key: "th", label: "ไทย" },
        { key: "en", label: "EN" },
      ]}
    />
  );
}
