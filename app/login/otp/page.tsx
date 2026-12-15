import type { Metadata } from "next";
import { MAuthHero } from "@/components/auth/MAuthHero";
import { AuthTop } from "@/components/auth/AuthTop";
import { OtpBrand } from "@/components/auth/LoginBrand";
import { OtpForm } from "@/components/auth/OtpForm";
import { redirect } from "next/navigation";
import { getT } from "@/lib/lang-server";
import { supabaseEnabled } from "@/lib/supabase/env";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("ยืนยันรหัส OTP", "Confirm OTP") };
}

export default async function OtpPage({ searchParams }: { searchParams: Promise<{ to?: string; next?: string }> }) {
  const { to, next } = await searchParams;
  // Live mode needs the number the code was sent to; without it go back to the login form.
  if (supabaseEnabled() && !to) redirect(`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`);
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
