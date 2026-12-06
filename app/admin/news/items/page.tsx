import { NewsList } from "@/components/admin/NewsList";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "รายการข่าว" };

export default async function NewsItemsPage() {
  const desk = await getNewsDesk();
  return <NewsList desk={desk} />;
}
