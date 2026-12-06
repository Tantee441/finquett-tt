import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { authClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";

/**
 * Email sign-in link. Point the Supabase "Magic Link" email template at:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}
 */
export async function GET(req: NextRequest) {
  const token_hash = req.nextUrl.searchParams.get("token_hash");
  const type = (req.nextUrl.searchParams.get("type") ?? "email") as EmailOtpType;
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (token_hash) {
    const supa = await authClient();
    const { error } = await supa.auth.verifyOtp({ token_hash, type });
    if (error) return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error.message)}`, req.url));
  }
  return NextResponse.redirect(new URL(`/auth/finish${next ? `?next=${encodeURIComponent(next)}` : ""}`, req.url));
}
