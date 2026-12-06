import { TopicsView } from "@/components/admin/TopicsView";
import { getTopics } from "@/lib/admin";

export const metadata = { title: "หัวข้อ" };

export default async function TopicsPage() {
  const topics = await getTopics();
  return <TopicsView topics={topics} />;
}
