import { contentFor } from "@/lib/content";
import { getLang } from "@/lib/lang-server";
import { Ticker } from "@/components/landing/Ticker";
import { MarketingNav } from "@/components/landing/MarketingNav";
import { Hero } from "@/components/landing/Hero";
import { Problem } from "@/components/landing/Problem";
import { Steps } from "@/components/landing/Steps";
import { SummaryShowcase } from "@/components/landing/SummaryShowcase";
import { FeatureSwitcher } from "@/components/landing/FeatureSwitcher";
import { TopicBrowser } from "@/components/landing/TopicBrowser";
import { ReviewMarquee } from "@/components/landing/ReviewMarquee";
import { PricingTable } from "@/components/landing/PricingTable";
import { DeviceRow } from "@/components/landing/DeviceRow";
import { NewsSources } from "@/components/landing/NewsSources";
import { Trust } from "@/components/landing/Trust";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";

const faqJsonLd = (content: ReturnType<typeof contentFor>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: content.faq.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a.join("\n\n") },
  })),
});

export async function LandingPage() {
  const lang = await getLang();
  return (
    <div className="lp">
      <Ticker />
      <div className="fq-glow-a" aria-hidden="true" style={{ top: -120 }} />
      <div className="fq-glow-b" aria-hidden="true" />
      <MarketingNav />
      <main>
        <Hero />
        <Problem />
        <Steps />
        <SummaryShowcase />
        <FeatureSwitcher />
        <TopicBrowser />
        <ReviewMarquee />
        <PricingTable />
        <DeviceRow />
        <NewsSources />
        <Trust />
        <FaqAccordion />
        <FinalCta />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(contentFor(lang))).replace(/</g, "\\u003c") }} />
    </div>
  );
}
