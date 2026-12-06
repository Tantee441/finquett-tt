import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin/auth";
import { supabaseEnabled } from "@/lib/supabase/env";
import "../admin.css";
import { GoogleLogo } from "@/components/auth/BrandLogos";
import { GoogleSignIn } from "@/components/auth/GoogleSignIn";

export const metadata: Metadata = { title: "เข้าสู่ระบบ Backoffice", robots: { index: false, follow: false } };

const box: React.CSSProperties = { maxWidth: 420, margin: "12vh auto", padding: 32, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.08)", boxShadow: "0 18px 40px rgba(35,60,120,.10)", fontFamily: "var(--font-noto-thai), sans-serif", color: "#0F1B33" };
const btn: React.CSSProperties = { display: "block", textAlign: "center", height: 48, lineHeight: "48px", borderRadius: 999, background: "#233C78", color: "#FFFFFF", fontWeight: 700, textDecoration: "none", marginTop: 12 };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const { error, next } = await searchParams;
  const me = await currentAdmin();
  if (me) redirect(next && next.startsWith("/admin") ? next : "/admin");
  const back = encodeURIComponent(next && next.startsWith("/admin") ? next : "/admin/login");
  const signedInButNotAdmin = error === "forbidden" && supabaseEnabled();
  const user = supabaseEnabled() ? await (await import("@/lib/server/user")).authUser() : null;
  return (
    <main style={box}>
      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: ".08em", color: "#E87B35" }}>FINQUETT BACKOFFICE</p>
      <h1 style={{ margin: "6px 0 10px", fontSize: 26 }}>เข้าสู่ระบบผู้ดูแล</h1>
      <p style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.6, color: "#5B6476" }}>ใช้บัญชี Google หรืออีเมลที่ได้รับเชิญเป็นผู้ดูแล</p>
      {signedInButNotAdmin && (
        <p role="alert" style={{ margin: "0 0 14px", padding: "12px 14px", borderRadius: 14, background: "rgba(180,50,31,.08)", color: "#B4321F", fontSize: 14 }}>
          บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแล ให้ Super Admin เชิญอีเมลนี้ก่อน หรือออกจากระบบแล้วใช้บัญชีอื่น
        </p>
      )}
      <div style={{ marginTop: 12 }}>
        <GoogleSignIn
          next={decodeURIComponent(back)}
          fallback={
            <a href={`/auth/start?provider=google&next=${back}`} style={{ ...btn, marginTop: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, lineHeight: "normal", background: "#FFFFFF", color: "#1F1F1F", border: "1px solid rgba(35,60,120,.25)" }}>
              <GoogleLogo />
              เข้าสู่ระบบด้วย Google
            </a>
          }
        />
      </div>
      <a href={`/login?next=${back}`} style={{ ...btn, background: "#FFFFFF", color: "#233C78", border: "1px solid rgba(35,60,120,.25)" }}>ใช้อีเมล</a>
      {user && (
        <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: 13, color: "#5B6476" }}>เข้าสู่ระบบอยู่ในชื่อ {user.email ?? user.phone}</p>
      )}
      {user && (
        <a href="/auth/signout?next=/admin/login" style={{ display: "block", marginTop: 14, textAlign: "center", fontSize: 14, color: "#5B6476" }}>ออกจากระบบ</a>
      )}
    </main>
  );
}
