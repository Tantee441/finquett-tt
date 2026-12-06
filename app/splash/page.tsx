import type { Metadata } from "next";
import { Splash } from "@/components/onboarding/Splash";

export const metadata: Metadata = { title: "FINQUETT" };

export default function Page() {
  return <Splash />;
}
