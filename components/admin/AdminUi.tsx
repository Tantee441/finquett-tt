"use client";

import { supabaseEnabled } from "@/lib/supabase/env";
import { useEffect, useRef, useState } from "react";

type Ask = { title: string; body: string; confirmLabel?: string; danger?: boolean; run: () => void };

/** Confirm dialogs and a toast. Actions stay in the browser and reset on refresh. */
export function usePreview() {
  const [toast, setToast] = useState<string | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!ask) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAsk(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ask]);

  function notify(message: string) {
    setToast(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3800);
  }

  function confirm(next: Ask) {
    setAsk(next);
  }

  const dialog = (
    <>
      {toast ? (
        <div className="adm-toast" role="status">
          {toast}
        </div>
      ) : null}
      {ask ? (
        <div
          className="adm-modal-back"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setAsk(null);
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="adm-dialog-title" className="adm-modal">
            <h2 id="adm-dialog-title">{ask.title}</h2>
            <p>{ask.body}</p>
            {!supabaseEnabled() && <p className="adm-note">ตัวอย่างเท่านั้น รีเฟรชหน้าแล้วค่าจะกลับไปที่ข้อมูลชุดเดิม</p>}
            <div className="adm-row-end">
              <button type="button" className="adm-btn ghost" onClick={() => setAsk(null)}>
                ยกเลิก
              </button>
              <button
                type="button"
                className={`adm-btn ${ask.danger ? "danger" : "primary"}`}
                autoFocus
                onClick={() => {
                  const run = ask.run;
                  setAsk(null);
                  run();
                }}
              >
                {ask.confirmLabel ?? "ยืนยัน"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );

  return { notify, confirm, dialog };
}
