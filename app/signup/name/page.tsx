import type { Metadata } from "next";
import { AuthTop } from "@/components/auth/AuthTop";
import { SignupBrand } from "@/components/auth/AuthBrand";
import { NameForm } from "@/components/auth/NameForm";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("สมัครสมาชิก: ชื่อเล่น", "Sign up: nickname") };
}

export default function Page() {
  return (
    <div className="fq-auth">
      <SignupBrand step={1} />
      <main className="fq-am" id="main">
        <AuthTop step={1} back="/login" />
        <div className="fq-am-body">
          <NameForm />
        </div>
      </main>
    </div>
  );
}
