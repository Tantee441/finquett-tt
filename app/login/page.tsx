import type { Metadata } from "next";
import { MAuthHero } from "@/components/auth/MAuthHero";
import { AuthTop } from "@/components/auth/AuthTop";
import { LoginBrand } from "@/components/auth/LoginBrand";
import { LoginForm } from "@/components/auth/LoginForm";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("เข้าสู่ระบบ", "Log in") };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const t = await getT();
  const initialError =
    error === "suspended"
      ? t("บัญชีนี้ถูกระงับ ติดต่อทีมงานผ่านหน้าช่วยเหลือ", "This account is suspended. Contact the team through the help page.")
      : error === "expired"
        ? t("ลิงก์นี้หมดอายุหรือถูกใช้ไปแล้ว ขอลิงก์ใหม่ได้เลย", "This link has expired or was already used. Request a new one.")
        : error
          ? t("เข้าสู่ระบบไม่สำเร็จ ลองอีกครั้ง", "Sign-in failed. Try again.")
          : undefined;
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
