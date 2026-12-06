import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

/**
 * Email sign-in link. LoginForm sends emailRedirectTo = <origin>/auth/confirm?type=email[&next=...]
 * and the Supabase "Magic Link" and "Confirm signup" templates (supabase/templates/magic_link.html)
 * link to {{ .RedirectTo }}&token_hash={{ .TokenHash }}.
 */
export async function GET(req: NextRequest) {
  const token_hash = req.nextUrl.searchParams.get("token_hash");
  const type = (req.nextUrl.searchParams.get("type") ?? "email") as EmailOtpType;
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (token_hash) {
    const supa = await authClient();
    const { error } = await supa.auth.verifyOtp({ token_hash, type });
    if (error) return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent("ลิงก์นี้หมดอายุหรือถูกใช้ไปแล้ว ขอลิงก์ใหม่ได้เลย")}`, req.url));
  }
  return NextResponse.redirect(new URL(`/auth/finish${next ? `?next=${encodeURIComponent(next)}` : ""}`, req.url));
}
