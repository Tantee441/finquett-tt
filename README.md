# FINQUETT — Landing page (Next.js)

แลนดิ้งเพจตาม `HANDOFF.md` ข้อ 12 · Next.js 15 (App Router) + TypeScript + Tailwind v4 · ฟอนต์ Outfit / Inter / Noto Sans Thai ผ่าน `next/font`

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## โครงสร้าง
- `app/page.tsx` — ประกอบ section ทั้งหมด + JSON-LD `FAQPage`
- `app/layout.tsx` — ฟอนต์, metadata (title / description / Open Graph `public/og.png`)
- `app/globals.css` — tokens + CSS จาก `design/tokens/landing.css` และ `web.css` (ticker, glow) + ส่วนเสริมสำหรับ React
- `components/landing/*` — `Ticker`, `MarketingNav`, `Hero` (+`CountUp`, `PushNotification`), `NewsFunnel`, `Steps`,
  `SummaryShowcase`, `FeatureSwitcher`, `TopicBrowser`, `ReviewMarquee`, `PricingTable`, `DeviceRow`, `Trust`,
  `FaqAccordion`, `FinalCta`, `Footer`
- `data/landing-content.json` — ข้อความทั้งหมด (อ่านผ่าน `lib/content.ts`)
- `app/login`, `app/legal/*` — หน้าชั่วคราว (ปุ่ม "เริ่มใช้ฟรี" ทุกจุดไป `/login`)

## พฤติกรรมที่ทำแล้ว (12.4–12.5)
- แท็บตัวอย่างสรุป / หมวดหัวข้อ / ฟีเจอร์ เป็น `role="tablist"` ใช้ลูกศรคีย์บอร์ดได้
- FeatureSwitcher เปลี่ยนเองทุก 5.2 วินาที, กดแล้วเริ่มนับใหม่, หยุดเมื่อแท็บเบราว์เซอร์ซ่อนหรือ `prefers-reduced-motion`
- FAQ เปิดทีละข้อ ข้อแรกเปิดไว้, รีวิววน 80 วินาที หยุดเมื่อชี้เมาส์
- Hero entrance, ตัวเลขนับขึ้น, แจ้งเตือนในจอมือถือ, news funnel, ticker — หยุดนิ่งทั้งหมดเมื่อ reduced motion

## ต้องทำก่อนเปิดตัว (ข้อ 12.8)
- ตัวเลข "1,000+ ผู้ใช้", รีวิว + รูปจริง, ป้าย App Store / Google Play ทางการ + ลิงก์, อีเมล/LINE OA ใน footer
- ถ่ายภาพใน `public/landing/` ใหม่จากแอปจริง, ตรวจ FAQ กับระบบจริง, ให้ฝ่ายกฎหมายตรวจคำเตือน
- Open Graph ใช้ `NEXT_PUBLIC_SITE_URL` แล้วจึง `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` (`https://`) — `localhost` เฉพาะตอน `next dev`
- ยังไม่ได้ต่อ analytics (ปุ่ม CTA มี `data-cta` ไว้แล้วสำหรับ event `cta_start_free`) — ก่อนโหลดสคริปต์วิเคราะห์หรือโฆษณา ต้องเรียก `hasConsent("analytics" | "marketing")` จาก `lib/consent.ts`
- หน้านโยบายใน `content/policies/` ยังเป็นร่างและมี `[รอยืนยัน:` `npm run check:policies` จึงไม่ผ่านโดยตั้งใจ และยังไม่ได้ผูกกับ `next build` หรือ CI ก่อนเปิดตัว: เติมช่องว่างจนสคริปต์ผ่าน แล้วเปลี่ยน `build` เป็น `npm run check:policies && next build` พร้อมเพิ่มขั้นเดียวกันใน `.github/workflows/ci.yml` และเอา `noindex` ออกจาก `policyHead` ใน `lib/policies.ts` กับ `app/(policies)/layout.tsx`

## Preview แบบ static (ไม่จำเป็นสำหรับ production)
`PREVIEW_EXPORT=1 npx next build` แล้ว `python3 scripts/make-preview.py .preview-build <ปลายทาง>` เพื่อทำสำเนาที่ใช้ path แบบ relative
