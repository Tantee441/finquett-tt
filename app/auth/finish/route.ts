import { NextResponse, type NextRequest } from "next/server";
import { currentProfile } from "@/lib/server/user";
import { safeNext } from "@/lib/safe-next";

/** After any sign-in: new members go through /signup, returning members to `next` (or home). */
export async function GET(req: NextRequest) {
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  const p = await currentProfile();
  if (!p) return NextResponse.redirect(new URL("/login", req.url));
  if (p.status === "suspended") return NextResponse.redirect(new URL("/auth/signout?reason=suspended", req.url));
  // Admins signing in to the backoffice skip the member signup steps.
  if (next?.startsWith("/admin")) return NextResponse.redirect(new URL(next, req.url));
  return NextResponse.redirect(new URL(p.registered ? next ?? "/" : "/signup/name", req.url));
}
