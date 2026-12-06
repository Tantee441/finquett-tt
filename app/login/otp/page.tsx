import type { Metadata } from "next";
import { MAuthHero } from "@/components/auth/MAuthHero";
import { AuthTop } from "@/components/auth/AuthTop";
import { OtpBrand } from "@/components/auth/LoginBrand";
import { OtpForm } from "@/components/auth/OtpForm";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("ยืนยันรหัส OTP", "Confirm OTP") };
}

export default async function OtpPage({ searchParams }: { searchParams: Promise<{ to?: string; next?: string }> }) {
  const { to, next } = await searchParams;
  return (
    <div className="fq-auth login">
      <OtpBrand />
      <main className="fq-am" id="main">
        <AuthTop back="/login" />
        <MAuthHero />
        <div className="fq-am-body">
          <OtpForm to={to || "081 234 5678"} next={next} />
        </div>
      </main>
    </div>
  );
}
