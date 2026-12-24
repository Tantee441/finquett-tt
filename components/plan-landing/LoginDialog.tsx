"use client";

import { useRef } from "react";

export const LOGIN_DIALOG_ID = "pl-login-dialog";

export function LoginDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <dialog id={LOGIN_DIALOG_ID} ref={ref} aria-labelledby="pl-login-title">
      <h3 id="pl-login-title">ยังไม่เปิดให้เข้าสู่ระบบ</h3>
      <p>แอปวางแผนการเงินของ FINQUETT กำลังจะเปิดให้ใช้งานเร็วๆ นี้ เมื่อเปิดแล้วจะเข้าสู่ระบบได้จากหน้านี้</p>
      <button type="button" className="btn" onClick={() => ref.current?.close()}>
        ตกลง
      </button>
    </dialog>
  );
}

export function LoginButton({ className, id, children }: { className?: string; id?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      id={id}
      className={className}
      onClick={() => {
        const dlg = document.getElementById(LOGIN_DIALOG_ID) as HTMLDialogElement | null;
        try {
          dlg?.showModal();
        } catch {
          dlg?.setAttribute("open", "");
        }
      }}
    >
      {children}
    </button>
  );
}
