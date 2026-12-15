import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Supabase Auth "Send SMS" hook (HTTPS) → sends the OTP through Boost SMS.
 * Supabase → Authentication → Hooks → Send SMS → HTTPS, URL = <site>/api/auth/sms-hook.
 * Env: SEND_SMS_HOOK_SECRET (the `v1,whsec_…` secret Supabase shows for the hook), BOOST_SMS_API_KEY.
 * Requests are verified with the Standard Webhooks signature (HMAC-SHA256) before anything is sent.
 */
const BOOST_URL = "https://app.boost-sms.com/api/v1/sms/send";
const MAX_AGE_S = 5 * 60;

function fail(status: number, message: string) {
  return NextResponse.json({ error: { http_code: status, message } }, { status });
}

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function verify(req: Request, body: string, secret: string) {
  const id = req.headers.get("webhook-id");
  const ts = req.headers.get("webhook-timestamp");
  const sigHeader = req.headers.get("webhook-signature");
  if (!id || !ts || !sigHeader) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > MAX_AGE_S) return false;
  const raw = secret.replace(/^v1,/, "").replace(/^whsec_/, "");
  const key = await crypto.subtle.importKey("raw", b64ToBytes(raw), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`));
  const expected = btoa(String.fromCharCode(...new Uint8Array(mac)));
  return sigHeader.split(" ").some((s) => {
    const [ver, sig] = s.split(",");
    return ver === "v1" && !!sig && timingSafeEqual(sig, expected);
  });
}

/** 66812345678 / +66812345678 → 0812345678 (Thai mobile only). */
function toLocalThai(phone: string) {
  const d = phone.replace(/\D/g, "");
  const local = d.startsWith("66") ? `0${d.slice(2)}` : d;
  return /^0[689]\d{8}$/.test(local) ? local : null;
}

export async function POST(req: Request) {
  const secret = process.env.SEND_SMS_HOOK_SECRET;
  const apiKey = process.env.BOOST_SMS_API_KEY;
  if (!secret || !apiKey) return fail(500, "SMS is not configured");

  const body = await req.text();
  if (!(await verify(req, body, secret))) return fail(401, "Invalid signature");

  let payload: { user?: { phone?: string }; sms?: { otp?: string } };
  try {
    payload = JSON.parse(body);
  } catch {
    return fail(400, "Bad request");
  }
  const phone = payload.user?.phone ? toLocalThai(payload.user.phone) : null;
  const otp = payload.sms?.otp;
  if (!phone) return fail(400, "Only Thai mobile numbers are supported");
  if (!otp || !/^\d{4,8}$/.test(otp)) return fail(400, "Bad request");

  const res = await fetch(BOOST_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Idempotency-Key": crypto.randomUUID(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ to: phone, message: `รหัส OTP FINQUETT ของคุณคือ ${otp} (ใช้ได้ 10 นาที ห้ามบอกใคร)` }),
  });
  if (!res.ok) {
    console.error("boost-sms send failed", res.status);
    return fail(502, "Could not send the SMS");
  }
  return NextResponse.json({});
}
