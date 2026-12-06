import { NextResponse, type NextRequest } from "next/server";

export function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/", req.url));
  res.cookies.delete("fq_session");
  return res;
}
