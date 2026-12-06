import type { Metadata } from "next";
import { PolicyView } from "@/components/legal/PolicyView";
import { policyHead } from "@/lib/policies";

export function generateMetadata(): Metadata {
  return policyHead("terms");
}

export default function Page() {
  return <PolicyView slug="terms" />;
}
