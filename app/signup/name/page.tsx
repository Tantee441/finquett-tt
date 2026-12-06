import type { Metadata } from "next";
import { AuthTop } from "@/components/auth/AuthTop";
import { SignupBrand } from "@/components/auth/AuthBrand";
import { NameForm } from "@/components/auth/NameForm";

export const metadata: Metadata = { title: "สมัครสมาชิก: ชื่อเล่น" };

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
