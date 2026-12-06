import type { Metadata } from "next";
import { MAuthHero } from "@/components/auth/MAuthHero";
import { AuthTop } from "@/components/auth/AuthTop";
import { LoginBrand } from "@/components/auth/LoginBrand";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const initialError = error === "suspended" ? "บัญชีนี้ถูกระงับ ติดต่อทีมงานผ่านหน้าช่วยเหลือ" : error ? "เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง" : undefined;
  return (
    <div className="fq-auth login">
      <LoginBrand />
      <main className="fq-am" id="main">
        <AuthTop />
        <MAuthHero />
        <div className="fq-am-body">
          <LoginForm next={next} initialError={initialError} />
        </div>
      </main>
    </div>
  );
}
