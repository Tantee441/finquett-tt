import type { Metadata, Viewport } from "next";
import { Outfit, Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import "./web.css";
import "./landing.css";
import { resolveSiteUrl } from "@/lib/site-url";
import { MeScript } from "@/components/MeScript";
import { connection } from "next/server";
import { Suspense } from "react";
import { NavProgress } from "@/components/NavProgress";
import { supabaseEnabled } from "@/lib/supabase/env";

const outfit = Outfit({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-outfit", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoThai = Noto_Sans_Thai({ subsets: ["thai"], weight: ["400", "500", "600", "700"], variable: "--font-noto-thai", display: "swap" });

const title = "FINQUETT | แพลตฟอร์มสรุปข่าวการเงินจบใน 3 นาที";
const description =
  "คัดเฉพาะข่าวสำคัญจากหมวดที่คุณติดตาม อัปเดตทุกเช้าและเย็น อ้างอิงแหล่งข่าวทุกชิ้น ใช้ฟรีตลอดไป";
const ogImage = "/og.png?v=2";

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: { default: title, template: "%s | FINQUETT" },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "th_TH",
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

export const viewport: Viewport = { themeColor: "#233C78" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // With Supabase every page is per-member and reads the database, so render on request.
  // This also keeps `next build` from needing database access. The static preview is unaffected.
  if (supabaseEnabled()) await connection();
  return (
    <html lang="th" className={`${outfit.variable} ${inter.variable} ${notoThai.variable}`}>
      <body>
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        <MeScript />
        {children}
      </body>
    </html>
  );
}
