import type { Metadata } from "next";
import { AuthTop } from "@/components/auth/AuthTop";
import { SignupBrand } from "@/components/auth/AuthBrand";
import { BirthForm } from "@/components/auth/BirthForm";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("สมัครสมาชิก: วันเกิด", "Sign up: birthday") };
}

export default function Page() {
  return (
    <div className="fq-auth">
      <SignupBrand step={2} />
      <main className="fq-am" id="main">
        <AuthTop step={2} back="/signup/name" />
        <div className="fq-am-body">
          <BirthForm />
        </div>
      </main>
    </div>
  );
}
