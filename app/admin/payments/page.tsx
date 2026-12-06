import { PaymentsView } from "@/components/admin/PaymentsView";
import { getPayments } from "@/lib/admin";

export const metadata = { title: "การชำระเงิน" };

export default async function PaymentsPage() {
  const data = await getPayments();
  return <PaymentsView data={data} />;
}
