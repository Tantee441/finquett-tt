import type { Metadata } from "next";
import { AuthTop } from "@/components/auth/AuthTop";
import { SignupBrand } from "@/components/auth/AuthBrand";
import { BirthForm } from "@/components/auth/BirthForm";

export const metadata: Metadata = { title: "สมัครสมาชิก: วันเกิด" };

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
