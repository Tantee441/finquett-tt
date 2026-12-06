import { notFound } from "next/navigation";
import { MemberDetail } from "@/components/admin/MemberDetail";
import { getMember, listMembers } from "@/lib/admin";

export const metadata = { title: "รายละเอียดสมาชิก" };

export async function generateStaticParams() {
  const members = await listMembers();
  return members.map((m) => ({ id: m.id }));
}

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getMember(id);
  if (!detail) notFound();
  return <MemberDetail detail={detail} />;
}
