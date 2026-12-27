export const dynamic = "force-static";

export function GET() {
  return new Response(null, { status: 307, headers: { Location: "/files/Finance-Planner-2027.xlsx" } });
}
