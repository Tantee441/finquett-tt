import { NextResponse } from "next/server";
import { supabaseEnabled } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Scheduled jobs. Call with `Authorization: Bearer $CRON_SECRET` (Vercel Cron sends this header).
 *   tick       fetch (hourly) + summarize a batch + publish due  <- run every 15 minutes
 *   fetch | summarize | publish  the single steps
 */
async function run(req: Request, { params }: { params: Promise<{ job: string }> }) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  if (!supabaseEnabled()) return NextResponse.json({ ok: false, error: "supabase not configured" }, { status: 503 });
  const { job } = await params;
  const p = await import("@/lib/server/pipeline");
  const jobs: Record<string, () => Promise<unknown>> = {
    tick: p.tick,
    fetch: () => p.fetchSources(),
    summarize: () => p.summarizePending(Number(process.env.FQ_SUMMARY_BATCH || 10)),
    publish: p.publishDue,
  };
  if (!jobs[job]) return NextResponse.json({ ok: false, error: "unknown job" }, { status: 404 });
  try {
    return NextResponse.json({ ok: true, job, result: await jobs[job]() });
  } catch (e) {
    return NextResponse.json({ ok: false, error: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}

export const GET = run;
export const POST = run;
