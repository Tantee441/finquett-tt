"use client";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

export type ActionResult = { ok: boolean; mock?: boolean; message?: string | null; error?: string };

export async function adminAction(action: string, payload: Record<string, unknown>): Promise<ActionResult> {
  try {
    const res = await fetch("/api/admin/action", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, payload }) });
    return (await res.json()) as ActionResult;
  } catch {
    return { ok: false, error: "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้" };
  }
}

/**
 * Persist an admin change, then tell the user. Returns true when saved (or in preview mode,
 * where nothing is persisted and `mock` is shown instead). Refreshes server data on success.
 */
export function useAdminAction(notify: (m: string) => void) {
  const router = useRouter();
  return useCallback(
    async (action: string, payload: Record<string, unknown>, msg: { ok: string; mock?: string }) => {
      const r = await adminAction(action, payload);
      if (!r.ok) {
        notify(r.error || "บันทึกไม่สำเร็จ");
        return false;
      }
      notify(r.mock ? msg.mock ?? `${msg.ok} (ตัวอย่าง ยังไม่บันทึก)` : r.message || msg.ok);
      if (!r.mock) router.refresh();
      return true;
    },
    [notify, router],
  );
}
