import { NewsSources } from "@/components/admin/NewsSources";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "แหล่งข่าว" };

export default async function NewsSourcesPage() {
  const desk = await getNewsDesk();
  return <NewsSources desk={desk} />;
}
