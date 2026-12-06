import type { Metadata } from "next";
import { AuthTop } from "@/components/auth/AuthTop";
import { OtpBrand } from "@/components/auth/LoginBrand";
import { OtpForm } from "@/components/auth/OtpForm";

export const metadata: Metadata = { title: "ยืนยันรหัส OTP" };

export default async function OtpPage({ searchParams }: { searchParams: Promise<{ to?: string; next?: string }> }) {
  const { to, next } = await searchParams;
  return (
    <div className="fq-auth">
      <OtpBrand />
      <main className="fq-am" id="main">
        <AuthTop back="/login" />
        <div className="fq-am-body">
          <OtpForm to={to || "081 234 5678"} next={next} />
        </div>
      </main>
    </div>
  );
}
