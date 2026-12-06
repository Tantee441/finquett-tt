import type { Metadata } from "next";
import { PolicyView } from "@/components/legal/PolicyView";
import { policyHead } from "@/lib/policies";

export function generateMetadata(): Metadata {
  return policyHead("privacy");
}

export default function Page() {
  return <PolicyView slug="privacy" />;
}
