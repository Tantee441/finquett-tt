import { AnnouncementsView } from "@/components/admin/AnnouncementsView";
import { getAnnouncements } from "@/lib/admin";

export const metadata = { title: "ประกาศ" };

export default async function AnnouncementsPage() {
  const items = await getAnnouncements();
  return <AnnouncementsView items={items} />;
}
