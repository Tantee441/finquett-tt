import { FeedbackView } from "@/components/admin/FeedbackView";
import { getFeedback } from "@/lib/admin";

export const metadata = { title: "ความเห็น AI" };

export default async function FeedbackPage() {
  const data = await getFeedback();
  return <FeedbackView data={data} />;
}
