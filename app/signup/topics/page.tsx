import type { Metadata } from "next";
import { AuthTop } from "@/components/auth/AuthTop";
import { SignupBrand } from "@/components/auth/AuthBrand";
import { SignupTopics } from "@/components/auth/SignupTopics";
import { api } from "@/lib/api";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("สมัครสมาชิก: หัวข้อที่สนใจ", "Sign up: topics") };
}

export default async function Page() {
  const groups = await api.getTopicGroups();
  return (
    <div className="fq-auth wide">
      <SignupBrand step={3} />
      <main className="fq-am" id="main">
        <AuthTop step={3} back="/signup/birth" />
        <div className="fq-am-body">
          <SignupTopics groups={groups} />
        </div>
      </main>
    </div>
  );
}
