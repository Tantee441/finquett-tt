import type { Metadata } from "next";
import { LegalDoc } from "@/components/app/legal/LegalDoc";

export const metadata: Metadata = { title: "ข้อกำหนดการใช้งาน" };

export default function Page() {
  return <LegalDoc doc="terms" />;
}
