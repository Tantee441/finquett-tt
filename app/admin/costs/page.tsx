import { CostsView } from "@/components/admin/CostsView";
import { getCosts } from "@/lib/admin";

export const metadata = { title: "ต้นทุนและกำไร" };

export default async function CostsPage() {
  const data = await getCosts();
  return <CostsView data={data} />;
}
