import { MembersView } from "@/components/admin/MembersView";
import { listMembers } from "@/lib/admin";

export const metadata = { title: "สมาชิก" };

export default async function MembersPage() {
  const members = await listMembers();
  return <MembersView members={members} />;
}
