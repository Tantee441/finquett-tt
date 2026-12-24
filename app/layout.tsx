import type { Metadata, Viewport } from "next";
import { Outfit, Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import "./web.css";
import "./landing.css";
import "./plan-landing.css";
import { resolveSiteUrl } from "@/lib/site-url";
import { MeScript } from "@/components/MeScript";
import { connection } from "next/server";
import { Suspense } from "react";
import { NavProgress } from "@/components/NavProgress";
import { LangProvider } from "@/components/LangProvider";
import { getLang } from "@/lib/lang-server";
import { supabaseEnabled } from "@/lib/supabase/env";
import Script from "next/script";

import { headers } from "next/headers";
import { hostKind } from "@/lib/hosts";

/**
 * Google Tag Manager container per domain: the website (finquett.com) and the member app
 * (app.finquett.com) report to separate containers. The backoffice and other hosts
 * (localhost, Vercel previews) load none. Env vars override an ID, or turn it off when empty.
 */
const GTM = {
  web: process.env.GTM_WEB_ID ?? "GTM-K5HW897L",
  app: process.env.GTM_APP_ID ?? "GTM-PVFB3DNB",
} as const;

const outfit = Outfit({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-outfit", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoThai = Noto_Sans_Thai({ subsets: ["thai"], weight: ["400", "500", "600", "700"], variable: "--font-noto-thai", display: "swap" });

const ogImage = "/og.png?v=2";
const COPY = {
  th: {
    title: "FINQUETT | แอปวางแผนการเงินส่วนบุคคล วางแผนวันนี้ เลือกได้มากกว่า",
    description: "FINQUETT บอกคุณว่าก่อนเงินเดือนออกเหลือใช้เท่าไร มีบิลอะไรต้องจ่าย และเงินออมกับหนี้เป็นไปตามแผนไหม ใช้ฟรีตลอดไป",
    locale: "th_TH",
  },
  en: {
    title: "FINQUETT | Personal finance planning, plan today for more options",
    description: "FINQUETT tells you how much is left until payday, which bills are due, and whether your savings and debt are on plan. Free forever.",
    locale: "en_US",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const { title, description, locale } = COPY[await getLang()];
  return {
    metadataBase: resolveSiteUrl(),
    title: { default: title, template: "%s | FINQUETT" },
    description,
    alternates: { languages: { th: "/", en: "/en" } },
    openGraph: {
      title,
      description,
      type: "website",
      locale,
      siteName: "FINQUETT",
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
  };
}

export const viewport: Viewport = { themeColor: "#233C78" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // With Supabase every page is per-member and reads the database, so render on request.
  // This also keeps `next build` from needing database access. The static preview is unaffected.
  if (supabaseEnabled()) await connection();
  const lang = await getLang();
  const kind = hostKind((await headers()).get("host"));
  const GTM_ID = kind === "web" || kind === "app" ? GTM[kind] : "";
  return (
    <html lang={lang} className={`${outfit.variable} ${inter.variable} ${notoThai.variable}`}>
      <body>
        {GTM_ID && (
          <>
            <Script id="gtm-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});`}
            </Script>
            <Script id="gtm" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
            <noscript>
              <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
            </noscript>
          </>
        )}
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        <MeScript />
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
