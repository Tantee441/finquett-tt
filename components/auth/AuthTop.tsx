import Link from "next/link";
import { ArrowLeft, ChevronLeft } from "lucide-react";
import { LangSwitch } from "./LangSwitch";
import { getT } from "@/lib/lang-server";

/** Top row of the form column: "หน้าแรก" link or step progress, plus language switch. */
export async function AuthTop({ back, step }: { back?: string; step?: 1 | 2 | 3 }) {
  const t = await getT();
  return (
    <div className="fq-am-top">
      {step ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
          <Link href={back ?? "/login"} aria-label={t(t("ย้อนกลับ", "Back"), "Back")} style={{ flex: "none", width: 44, height: 44, borderRadius: 14, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#233C78" }}>
            <ChevronLeft size={20} strokeWidth={2} aria-hidden="true" />
          </Link>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#5B6476", whiteSpace: "nowrap" }}>{t(`ขั้นที่ ${step} จาก 3`, `Step ${step} of 3`)}</span>
          <span className="fq-steps" aria-hidden="true">
            {[1, 2, 3].map((n) => (
              <i key={n} className={n <= step ? "on" : ""} />
            ))}
          </span>
        </div>
      ) : (
        <Link href={back ?? "/"} className="fa-btn text" style={{ padding: "0 4px" }}>
          <ArrowLeft size={18} strokeWidth={2} aria-hidden="true" />
          <span className="fq-am-backtx">{t("หน้าแรก", "Home")}</span>
        </Link>
      )}
      <LangSwitch />
    </div>
  );
}
