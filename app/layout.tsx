import type { Metadata, Viewport } from "next";
import { Outfit, Inter, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";
import "./web.css";
import "./landing.css";

const outfit = Outfit({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-outfit", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const notoThai = Noto_Sans_Thai({ subsets: ["thai"], weight: ["400", "500", "600", "700"], variable: "--font-noto-thai", display: "swap" });

const title = "FINQUETT แอปสรุปข่าวการเงินด้วย AI อ่านจบใน 3 นาที";
const description =
  "สรุปข่าวการเงินเป็นภาษาไทยวันละ 2 รอบ 06:00 และ 18:00 หัวข้อละไม่เกิน 5 ข่าว บอกความสำคัญ และแนบลิงก์ต้นฉบับทุกข่าว ใช้ฟรีตลอดไป";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: title, template: "%s | FINQUETT" },
  description,
  openGraph: { title, description, type: "website", locale: "th_TH", siteName: "FINQUETT", images: [{ url: "/og.png", width: 1200, height: 630, alt: "FINQUETT" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export const viewport: Viewport = { themeColor: "#233C78" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${outfit.variable} ${inter.variable} ${notoThai.variable}`}>
      <body>{children}</body>
    </html>
  );
}
