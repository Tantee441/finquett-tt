import type { Metadata } from "next";
import { LegalDoc } from "@/components/app/legal/LegalDoc";

export const metadata: Metadata = { title: "นโยบายความเป็นส่วนตัว" };

export default function Page() {
  return <LegalDoc doc="privacy" />;
}
