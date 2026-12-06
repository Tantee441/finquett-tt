import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

const title = "FINQUETT | Finance news, summarised in 3 minutes";
const description = "Only the finance news that matters for the topics you follow, updated every morning and evening, with a source for every story. Free forever.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/en", languages: { th: "/", en: "/en" } },
  openGraph: { title, description, locale: "en_US", url: "/en" },
  twitter: { title, description },
};

/** English website (middleware marks /en so every component renders in English). */
export default function EnglishLanding() {
  return <LandingPage />;
}
