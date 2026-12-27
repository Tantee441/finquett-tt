export const dynamic = "force-dynamic";

/** Finance Planner 2027 download link (the owner's spelling "dowload" and the correct "download" both work). */
export function GET() {
  return new Response(null, { status: 307, headers: { Location: "/files/Finance-Planner-2027.xlsx" } });
}
