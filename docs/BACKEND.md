# FINQUETT หลังบ้าน (Supabase + Gemini + Claude + Stripe)

เอกสารนี้อธิบายว่าระบบหลังบ้านทำงานอย่างไร ต้องตั้งค่าอะไรบ้าง และส่วนไหนยังรอคีย์จากบริการภายนอก

## ภาพรวม

| ส่วน | ไฟล์หลัก | สถานะ |
|---|---|---|
| ฐานข้อมูล + สิทธิ์ (RLS ปิดทุกตาราง เข้าได้ผ่านเซิร์ฟเวอร์เท่านั้น) | `supabase/migrations/*` | ใช้งานได้ |
| เข้าสู่ระบบ Google / อีเมล | `app/auth/*`, `components/auth/*`, `middleware.ts` | Google ต้องเปิดใน Supabase (ดูด้านล่าง) ปุ่ม Apple และเบอร์โทรซ่อนไว้ (`PHONE_LOGIN`, `APPLE_LOGIN` ใน `components/auth/LoginForm.tsx`) |
| ข้อมูลแอป (ข่าว รอบข่าว หัวข้อ บันทึก แจ้งเตือน) | `lib/api/supabase.ts`, `lib/server/me-state.ts` | ใช้งานได้ |
| หลังบ้าน `/admin` (อ่าน + แก้ไข + บันทึกการทำงาน) | `lib/admin/db-snapshot.ts`, `app/api/admin/action/route.ts` | ใช้งานได้ |
| ดึงข่าว RSS → สรุปด้วย Gemini → จัดรอบ 06:00/18:00 → เผยแพร่ | `lib/server/pipeline.ts`, `lib/server/gemini.ts`, `app/api/cron/[job]` | รอ `GEMINI_API_KEY` |
| ถาม AI (Gemini เป็นค่าเริ่มต้น หรือ Claude) | `app/api/ai/ask/route.ts`, `app/api/ai/thread/route.ts` | ใช้ `GEMINI_API_KEY` ตัวเดียวกับระบบสรุปข่าว เก็บประวัติแชทใน `ai_threads` / `ai_messages` |
| ชำระเงินบนเว็บ | `lib/server/billing.ts`, `lib/server/stripe.ts`, `app/api/billing/*` | ไม่มีคีย์ Stripe = ระบบจำลอง (บันทึกลงฐานข้อมูลจริง) |
| App Store / Google Play | `app/api/billing/revenuecat/webhook` | รอ RevenueCat |

ถ้าไม่ตั้ง `NEXT_PUBLIC_SUPABASE_URL` แอปจะกลับไปใช้ข้อมูลตัวอย่างเหมือนเดิม (ใช้กับ preview แบบ static)

## ตัวแปรสภาพแวดล้อม

คัดลอก `.env.example` เป็น `.env.local` (ห้าม commit) แล้วกรอกค่า บน production ให้ใส่ใน Cloudflare (ดูหัวข้อ "Deploy บน Cloudflare Workers" ด้านล่าง)

| ตัวแปร | จำเป็น | ใช้ทำอะไร |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ใช่ | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | ใช่ | คีย์ฝั่งเซิร์ฟเวอร์ ห้ามเปิดเผย |
| `CRON_SECRET` | ใช่ | รหัสที่งานตั้งเวลาต้องส่งมาใน `Authorization: Bearer …` |
| `GEMINI_API_KEY` | สำหรับสรุปข่าวอัตโนมัติ | ได้จาก Google AI Studio |
| `GEMINI_MODEL` | ไม่ | ค่าเริ่มต้น `gemini-3.5-flash-lite` (รุ่นที่ Google แนะนำสำหรับคีย์ใหม่) ตรวจชื่อรุ่นปัจจุบันที่ ai.google.dev แล้วใส่รุ่นที่ต้องการ |
| `GEMINI_PRO_MODEL` | ไม่ | รุ่นแรงสำหรับสมาชิก Pro: วิเคราะห์เชิงลึกรายข่าว (ทำครั้งแรกที่สมาชิก Pro เปิดข่าว แล้วเก็บไว้ใน `news_items.pro`) และถาม AI ของ Pro ค่าเริ่มต้น `gemini-3.5-pro` ถ้ารุ่นนี้ใช้ไม่ได้จะถอยไปใช้ `GEMINI_MODEL` และบันทึกใน `app_errors` (source `gemini.pro_model`) |
| `FQ_GEMINI_PRO_PRICE_IN` / `_OUT` | ไม่ | ราคา USD ต่อ 1 ล้านโทเคนของรุ่น Pro สำหรับคำนวณค่าใช้จ่ายในหลังบ้าน (ค่าเริ่มต้น 1.25 / 10 เป็นค่าประมาณ ให้ใส่ราคาจริง) |
| `FQ_GEMINI_PRICE_IN`, `FQ_GEMINI_PRICE_OUT` | ไม่ | ราคา USD ต่อ 1 ล้านโทเคนของรุ่นที่ใช้ สำหรับคิดต้นทุนในหลังบ้าน (ค่าเริ่มต้น 0.3 / 2.5) ควรตั้งให้ตรงกับหน้าราคาของ Google |
| `FQ_ASK_PROVIDER` | ไม่ | ตั้งเป็น `claude` ถ้าอยากให้ถาม AI ใช้ Claude แทน Gemini (ต้องมี `ANTHROPIC_API_KEY`) |
| `ANTHROPIC_API_KEY` | ไม่ | ได้จาก Claude Console ใช้เมื่อ `FQ_ASK_PROVIDER=claude` |
| `FQ_ASK_MODEL` | ไม่ | ค่าเริ่มต้น `claude-opus-5-5` |
| `FQ_USD_THB` | ไม่ | อัตราแลกเปลี่ยนสำหรับคิดต้นทุน AI เป็นบาท (ค่าเริ่มต้น 35) |
| `FQ_SUMMARY_BATCH` | ไม่ | จำนวนข่าวที่สรุปต่อรอบ cron (ค่าเริ่มต้น 10) |
| `FQ_FEED_TAKE` | ไม่ | ข่าวล่าสุดที่ดึงจากแต่ละแหล่งต่อครั้ง (ค่าเริ่มต้น 10) ข่าวเก่ากว่า 24 ชม. และหัวข่าวซ้ำกับที่ดึงไปแล้ว 2 วันจะไม่ถูกส่งให้ AI |
| `FQ_MAX_PER_ROUND` | ไม่ | ข่าวสูงสุดต่อรอบ (ค่าเริ่มต้น 25) รอบเต็มแล้วข่าวทั่วไปจะถูกซ่อน ข่าวสำคัญจะแทนที่ข่าวที่สำคัญน้อยกว่าหรือรอได้อีกหนึ่งรอบ |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | สำหรับเก็บเงินจริง | Stripe Dashboard |
| `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY` | สำหรับเก็บเงินจริง | Price ID ของแพ็กเกจ 99 / 790 บาท (สกุล THB, recurring) |
| `REVENUECAT_WEBHOOK_SECRET` | สำหรับแอปมือถือ | ค่าที่ตั้งเป็น Authorization header ใน RevenueCat |
| `FQ_DEV_LOGIN=1` | เฉพาะตอนพัฒนา | เปิด `/auth/dev?email=` สำหรับทดสอบ (ใช้ไม่ได้ใน production) |

## ตั้งค่าครั้งแรก

1. **ฐานข้อมูล**: migration อยู่ใน `supabase/migrations/` (ติดตั้งแล้วในโปรเจกต์ปัจจุบัน) ถ้าสร้างโปรเจกต์ใหม่ใช้ `supabase db push`
2. **ข้อมูลตั้งต้น** (หมวด 8 หมวด หัวข้อ 46 หัวข้อ ตั้งค่า และข่าวตัวอย่าง):
   ```bash
   npx tsx --env-file=.env.local scripts/seed.ts --admin อีเมลของคุณ
   ```
   `--admin` เชิญอีเมลนั้นเป็น Super Admin คนแรก เข้า `/admin/login` ด้วย Google บัญชีนั้นแล้วสิทธิ์จะเปิดเอง ใส่ `--no-demo` ถ้าไม่ต้องการข่าวตัวอย่าง
3. **Google Login** (ปุ่มที่เปิดอยู่ตอนนี้คือ Google กับอีเมล): Google Cloud Console → สร้าง OAuth Client (Web) → Authorized redirect URI = `https://<project-ref>.supabase.co/auth/v1/callback` → นำ Client ID/Secret ไปใส่ที่ Supabase → Authentication → Providers → Google จากนั้นที่ Authentication → URL Configuration ใส่โดเมนเว็บใน Site URL และเพิ่ม `https://<โดเมน>/auth/callback` ใน Redirect URLs
4. **Apple / OTP มือถือ**: โค้ดพร้อมแล้วแต่ซ่อนปุ่มไว้ เมื่อจะเปิด ให้เปิด provider ใน Supabase (Apple ต้องมี Apple Developer account, OTP ต้องเชื่อมผู้ให้บริการ SMS เช่น Twilio) แล้วตั้ง `NEXT_PUBLIC_PHONE_LOGIN=1` (OTP มือถือ) หรือเปลี่ยน `APPLE_LOGIN` เป็น `true` ใน `components/auth/LoginForm.tsx` (Apple)
   - SMS ส่งผ่าน Boost SMS ด้วย Send SMS hook: Supabase → Authentication → Hooks → Send SMS → HTTPS ชี้ไป `https://<โดเมนแอป>/api/auth/sms-hook` แล้วเก็บ secret ที่ Supabase ให้ไว้เป็น `SEND_SMS_HOOK_SECRET` พร้อม `BOOST_SMS_API_KEY` เป็น secret ของ Cloudflare Worker (รองรับเฉพาะเบอร์มือถือไทย) และเปิด Phone provider (ไม่ต้องใส่ Twilio)
5. **อีเมล**: ปรับเทมเพลต Magic Link ใน Supabase → Authentication → Email Templates ให้ลิงก์ไปที่ `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`

## โดเมน

โค้ดชุดเดียว deploy เป็น Cloudflare Worker ตัวเดียว (`finquett`) แยกตามโดเมนใน `middleware.ts` (ค่าอยู่ใน `lib/hosts.ts`)

| โดเมน | ใช้ทำอะไร | ถ้าเปิดหน้าอื่น |
|---|---|---|
| `finquett.com` (และ `www.`) | เว็บไซต์: หน้าแรก, `/legal/*` | หน้าแอปส่งไป `app.`, `/admin` ส่งไป `backoffice.` |
| `app.finquett.com` | แอปสมาชิก (`/` ยังไม่ล็อกอินกลับไปหน้าแรกของเว็บ) | `/admin` ส่งไป `backoffice.` |
| `backoffice.finquett.com` | หลังบ้าน (`/` ไป `/admin`) | หน้าแอปส่งไป `app.` |

โดเมนอื่น (localhost, `*.workers.dev`, ลิงก์ preview) เปิดได้ทุกหน้าเหมือนเดิม เปลี่ยนชื่อโดเมนได้ด้วย env `FQ_WEB_HOST`, `FQ_APP_HOST`, `FQ_ADMIN_HOST`
ล็อกอินแยกกันต่อโดเมน (คุกกี้ไม่แชร์ข้ามโดเมนย่อย) Supabase → Authentication → URL Configuration ต้องมี `https://app.finquett.com/**` และ `https://backoffice.finquett.com/**` ใน Redirect URLs

## Deploy บน Cloudflare Workers

ใช้ [OpenNext](https://opennext.js.org/cloudflare) แปลง Next.js เป็น Worker ชื่อ `finquett` ตั้งค่าใน `wrangler.jsonc` และ `open-next.config.ts`

- **Deploy:** ถ้าต่อ GitHub ไว้ใน Workers Builds จะ build และ deploy เองเมื่อ push `main` (คำสั่ง build: `npx opennextjs-cloudflare build` คำสั่ง deploy: `npx opennextjs-cloudflare deploy`) ถ้าไม่ได้ต่อ ให้รัน `npm run cf:deploy` จากเครื่องที่ล็อกอิน `wrangler` แล้ว
- **ลองก่อน deploy:** `npm run cf:preview` รันบน workerd ในเครื่อง ใกล้เคียง production กว่า `next dev`
- **ตัวแปร:** Workers & Pages → finquett → Settings → Variables and Secrets
  - ค่าลับ (`SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `GEMINI_API_KEY`, `STRIPE_*`) ใส่เป็นแบบ Secret
  - ค่าที่ขึ้นต้นด้วย `NEXT_PUBLIC_` ถูกฝังตอน build ต้องใส่ใน Settings → Build → Variables ด้วย ไม่อย่างนั้นหน้าเว็บจะไม่เห็นค่า
  - ตั้ง `NEXT_PUBLIC_SITE_URL=https://finquett.com` เสมอ (ลิงก์ Open Graph) เพราะบน Cloudflare ไม่มี `VERCEL_URL` ให้ใช้แทน
- **โดเมน:** Settings → Domains & Routes ผูก `finquett.com`, `www.finquett.com`, `app.finquett.com`, `backoffice.finquett.com` เข้ากับ Worker เดียวกัน
- **Logs:** เปิด observability ไว้แล้ว ดูได้ที่แท็บ Logs ของ Worker ความผิดพลาดของ Ask AI ฝั่ง Gemini ถูกเก็บในตาราง `app_errors` ของ Supabase ด้วย
- **แพ็กเกจ:** แพ็กเกจฟรีให้ CPU 10 ms ต่อคำขอ ไม่พอสำหรับหน้าที่ render ฝั่งเซิร์ฟเวอร์และงานสรุปข่าว ใช้ Workers Paid (CPU สูงสุด 30 วินาทีต่อคำขอ เวลารอ fetch ไม่นับ) ค่า `maxDuration` ใน route ใช้ได้เฉพาะ Vercel บน Cloudflare ไม่มีผล

## ข่าวอัตโนมัติ

1. เพิ่มแหล่งข่าวที่ `/admin/news/sources` → "เพิ่มแหล่งข่าว (RSS/Atom)" ระบบจะลองเปิดฟีดก่อนบันทึก
2. ตั้งงานเรียก `GET /api/cron/tick` ทุก 15 นาที พร้อม header `Authorization: Bearer $CRON_SECRET` ทุกครั้งจะ
   - ดึงฟีด (ไม่เกินชั่วโมงละครั้ง) แหล่งละไม่เกิน 10 ข่าวล่าสุด (`FQ_FEED_TAKE`) เก็บเฉพาะข่าวอายุไม่เกิน 24 ชม. ไม่ซ้ำ URL และข้ามหัวข่าวที่ซ้ำกับข่าวที่ดึงมาแล้วใน 2 วัน (ไม่เสียค่า AI)
   - สรุปเป็นภาษาไทยด้วย Gemini (หัวข่าว สรุป ประเด็น เนื้อหา Pro) และเลือกหัวข้อจาก 46 หัวข้อ ข่าวที่ไม่ใช่การเงินจะถูกซ่อน
   - จัดเข้าสล็อตถัดไปของหมวด (ไม่เกิน 5 ข่าวต่อหัวข้อ และไม่เกิน 25 ข่าวต่อรอบ `FQ_MAX_PER_ROUND`) รอบเต็มแล้วข่าวทั่วไปจะถูกซ่อน ข่าวสำคัญแทนที่ข่าวที่สำคัญน้อยกว่าหรือรอได้อีกหนึ่งรอบ หรือพักไว้ถ้าหมวด/แหล่งเปิด "บังคับตรวจ"
   - เผยแพร่ข่าวที่ถึงเวลา สร้าง Daily Brief ของรอบ และส่งแจ้งเตือนให้สมาชิกที่ติดตามหมวดนั้น (ตามการตั้งค่ารอบเช้า/เย็น) สมาชิกติดตามเป็นหมวดใหญ่ (`profiles.topics` เก็บ id ของ news_categories) Free ได้ 3 หมวด Pro ได้ทุกหมวด
3. ที่ใช้อยู่: Supabase `pg_cron` + `pg_net` งานชื่อ `finquett-tick` เรียก `https://app.finquett.com/api/cron/tick` ทุก 15 นาที ผ่านฟังก์ชัน `public.fq_call_cron(job)` ที่อ่าน `cron_secret` จาก Supabase Vault (migration `20261206184152_news_cron_schedule.sql`) ไม่ผูกกับโฮสต์ ย้ายโฮสต์แล้วใช้ต่อได้ถ้าโดเมนเดิม ดูผลล่าสุดได้ที่ `select * from net._http_response order by id desc limit 5`
4. งานย่อยเรียกแยกได้: `/api/cron/fetch`, `/api/cron/summarize`, `/api/cron/publish`

สรุปประจำสัปดาห์/เดือน (`/wrap`) ยังใช้ข้อมูลในตาราง `wraps` ที่ seed ไว้ ยังไม่ได้สร้างอัตโนมัติ

## ชำระเงิน

- **ไม่มี `STRIPE_SECRET_KEY`**: ใช้ระบบจำลอง สมัคร ทดลองฟรี 15 วัน ยกเลิก เปลี่ยนรอบบิล และ PromptPay (จ่ายเองหลัง 10 วินาที) ทำงานครบ และบันทึกลง `subscriptions` / `invoices` จริง บัตรทดสอบ 4242… ผ่าน, 4000 0000 0000 0002 ถูกปฏิเสธ
- **มีคีย์ Stripe**: บัตรใช้ Stripe Checkout (กรอกบัตรบนหน้า Stripe), PromptPay ใช้ใบแจ้งหนี้ของ Stripe (สแกนจ่ายบนหน้า hosted invoice), เปลี่ยนบัตรผ่าน Customer Portal
  - ตั้ง webhook ที่ `https://<โดเมน>/api/billing/stripe/webhook` เลือก event `checkout.session.completed`, `customer.subscription.*`, `invoice.finalized`, `invoice.paid`, `invoice.payment_failed`, `invoice.voided`, `invoice.marked_uncollectible`
  - เปิด PromptPay ใน Stripe → Payment methods และเปิด Customer Portal
- **App Store / Google Play**: ผ่าน RevenueCat ให้แอปล็อกอิน RevenueCat ด้วย Supabase user id แล้วตั้ง webhook เป็น `/api/billing/revenuecat/webhook` พร้อม Authorization header ชื่อ product ที่มีคำว่า `year`/`annual` จะนับเป็นรายปี
- ทดลองฟรีได้ครั้งเดียวต่อบัญชี (`profiles.trial_used`) ทุกช่องทาง
- ผู้ดูแลให้ Pro ฟรี / ขยายวันได้ที่หน้าสมาชิกใน `/admin`

## ลบข้อมูลตัวอย่างก่อนเปิดจริง

ข่าวและ wrap ตัวอย่างมี `is_demo = true` ลบได้ด้วย SQL Editor:
```sql
delete from news_items where is_demo;
delete from wraps where is_demo;
```

## พัฒนาบนเครื่อง

```bash
npm install
npm run dev
```
ทดสอบเข้าสู่ระบบโดยไม่ต้องใช้ Google: ตั้ง `FQ_DEV_LOGIN=1` แล้วเปิด `/auth/dev?email=you@example.com`
