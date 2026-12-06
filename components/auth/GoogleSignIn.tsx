"use client";
import { useEffect, useRef, useState } from "react";
import { supabaseEnabled } from "@/lib/supabase/env";
import { browserAuth } from "@/lib/supabase/browser";
import { useLang, useT } from "@/components/LangProvider";

/**
 * "Continue with Google" through Google Identity Services: Google's own button runs on this
 * page's domain, so Google's sign-in screen names our site instead of the Supabase project.
 * The ID token it returns is checked by Supabase (signInWithIdToken), then /auth/finish
 * routes the member (signup steps or `next`) exactly like the redirect flow did.
 *
 * Until Google's script has drawn its button (or when it cannot: no client ID, script
 * blocked), `fallback` is shown: the redirect-based link through /auth/start.
 */
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "115714937840-ee109iee9iv6ev549h8pu633bdmfh4st.apps.googleusercontent.com";
const SCRIPT = "https://accounts.google.com/gsi/client";

type Gsi = {
  accounts: {
    id: {
      initialize(o: Record<string, unknown>): void;
      renderButton(el: HTMLElement, o: Record<string, unknown>): void;
    };
  };
};

let loading: Promise<Gsi> | null = null;
function loadGsi(): Promise<Gsi> {
  const w = window as unknown as { google?: Gsi };
  if (w.google?.accounts?.id) return Promise.resolve(w.google);
  loading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.async = true;
    s.onload = () => (w.google?.accounts?.id ? resolve(w.google) : reject(new Error("gsi")));
    s.onerror = () => {
      loading = null;
      reject(new Error("gsi"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

function randomNonce() {
  const b = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, "");
}

async function sha256Hex(s: string) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(h), (x) => x.toString(16).padStart(2, "0")).join("");
}

export function GoogleSignIn({ next, fallback }: { next?: string; fallback: React.ReactNode }) {
  const t = useT();
  const lang = useLang();
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabaseEnabled() || !CLIENT_ID) return;
    let gone = false;
    (async () => {
      try {
        const gsi = await loadGsi();
        const raw = randomNonce();
        const hashed = await sha256Hex(raw);
        if (gone || !box.current) return;
        gsi.accounts.id.initialize({
          client_id: CLIENT_ID,
          nonce: hashed,
          ux_mode: "popup",
          use_fedcm_for_button: true,
          callback: async ({ credential }: { credential: string }) => {
            setBusy(true);
            setError("");
            const { error: err } = await browserAuth().auth.signInWithIdToken({ provider: "google", token: credential, nonce: raw });
            if (err) {
              setBusy(false);
              setError(t("เข้าสู่ระบบด้วย Google ไม่สำเร็จ ลองอีกครั้ง", "Google sign-in failed. Try again"));
              return;
            }
            window.location.assign(`/auth/finish${next ? `?next=${encodeURIComponent(next)}` : ""}`);
          },
        });
        const width = Math.min(400, Math.max(220, Math.round(box.current.parentElement?.clientWidth ?? 400)));
        gsi.accounts.id.renderButton(box.current, { type: "standard", theme: "outline", size: "large", shape: "pill", text: "continue_with", logo_alignment: "center", locale: lang, width });
        setReady(true);
      } catch {
        /* Script blocked or offline: the fallback link stays. */
      }
    })();
    return () => {
      gone = true;
    };
  }, [next, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div ref={box} aria-busy={busy} style={{ display: ready && !busy ? "flex" : "none", justifyContent: "center", minHeight: 44, width: "100%" }} />
      {busy && <p role="status" style={{ margin: 0, height: 44, lineHeight: "44px", fontSize: 15, color: "#5B6476" }}>{t("กำลังเข้าสู่ระบบ…", "Signing in…")}</p>}
      {!ready && !busy && <div style={{ width: "100%" }}>{fallback}</div>}
      {error && (
        <p role="alert" style={{ margin: 0, fontSize: 14, color: "#B4321F" }}>
          {error}
        </p>
      )}
    </div>
  );
}
