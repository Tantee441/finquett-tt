import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

/** OAuth (PKCE) return: exchange the code for a session cookie, then route by signup state. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  // Email link from a page loaded before /auth/confirm existed (the template appends token_hash).
  const token_hash = req.nextUrl.searchParams.get("token_hash");
  if (token_hash && !code) {
    const supa = await authClient();
    const { error } = await supa.auth.verifyOtp({ token_hash, type: "email" });
    if (error) return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent("ลิงก์นี้หมดอายุหรือถูกใช้ไปแล้ว ขอลิงก์ใหม่ได้เลย")}`, req.url));
  }
  if (code) {
    const supa = await authClient();
    const { error } = await supa.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error.message)}`, req.url));
  }
  return NextResponse.redirect(new URL(`/auth/finish${next ? `?next=${encodeURIComponent(next)}` : ""}`, req.url));
}
