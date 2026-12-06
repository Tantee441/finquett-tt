import { NextResponse, type NextRequest } from "next/server";
import { applyMeState } from "@/lib/server/me-state";
import { supabaseEnabled } from "@/lib/supabase/env";

/** One client-store write: { key, value }. See lib/server/me-state.ts for the keys. */
export async function POST(req: NextRequest) {
  if (!supabaseEnabled()) return NextResponse.json({ error: "disabled" }, { status: 404 });
  let body: { key?: unknown; value?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  if (typeof body.key !== "string") return NextResponse.json({ error: "key required" }, { status: 400 });
  try {
    const state = await applyMeState(body.key, body.value);
    return NextResponse.json({ ok: true, state });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "error";
    return NextResponse.json({ error: msg }, { status: msg === "unauthenticated" ? 401 : 400 });
  }
}
