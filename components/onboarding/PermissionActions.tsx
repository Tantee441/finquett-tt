"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { save } from "@/lib/client-store";
import { useT } from "@/components/LangProvider";

/** Asks the browser for notification permission, then goes home either way. */
export function PermissionActions() {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function enable() {
    setBusy(true);
    try {
      if ("Notification" in window && Notification.permission === "default") await Notification.requestPermission();
    } catch {
      /* unsupported browser: preference is still saved */
    }
    save("notif_prefs", { am: true, pm: true, quiet: true, hot: false, wrapW: true, wrapM: true });
    router.push("/");
  }
  return (
    <div className="fq-tour-act" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>
      <button type="button" className="fa-btn primary" style={{ minWidth: 200 }} onClick={enable} disabled={busy}>
        {t("เปิดการแจ้งเตือน", "Turn on notifications")}
      </button>
      <Link href="/" className="fa-btn text">{t("ไว้ทีหลัง", "Later")}</Link>
    </div>
  );
}
