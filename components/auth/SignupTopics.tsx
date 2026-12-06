"use client";
import { useRouter } from "next/navigation";
import type { TopicGroup } from "@/lib/api/types";
import { save, setCookie } from "@/lib/client-store";
import { TopicGrid, useTopicSelection } from "./TopicPicker";
import { useT } from "@/components/LangProvider";

export function SignupTopics({ groups }: { groups: TopicGroup[] }) {
  const t = useT();
  const router = useRouter();
  const { sel, hit, toggle } = useTopicSelection(3, true);
  function done() {
    save("topics", sel);
    setCookie("fq_registered", "1");
    router.push("/welcome");
  }
  return (
    <>
      <h1>{t("สนใจข่าวเรื่องไหน", "What news interests you?")}</h1>
      <p className="fq-am-lead">{t("แพ็กเกจ Free เลือกได้ 3 หัวข้อ เปลี่ยนทีหลังได้ที่โปรไฟล์ ผู้ใช้ Pro เลือกได้ไม่จำกัด", "The Free plan includes 3 topics; change them later in your profile. Pro members can pick unlimited topics.")}</p>
      <TopicGrid groups={groups} sel={sel} toggle={toggle} />
      <div className="fq-stickybar">
        <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.4 }}>
          <b style={{ fontSize: 15 }}>{t(`เลือกแล้ว ${sel.length}/3 หัวข้อ`, `${sel.length}/3 topics selected`)}</b>
          <span role="status" style={{ fontSize: 13, color: hit ? "#B4561A" : "#6B768C", fontWeight: hit ? 600 : 400 }}>
            {hit ? t("ครบ 3 หัวข้อแล้ว เอาหัวข้อเดิมออกก่อน หรือใช้ Pro", "You've picked 3. Remove one first, or go Pro") : sel.length === 0 ? t("เลือกอย่างน้อย 1 หัวข้อ", "Pick at least 1 topic") : t("ข่าวรอบแรกของคุณมาเวลา 18:00 วันนี้", "Your first round arrives at 18:00 today")}
          </span>
        </span>
        <button type="button" className="fa-btn primary" style={{ height: 48 }} onClick={done} disabled={sel.length === 0} aria-disabled={sel.length === 0}>
          {t("เสร็จสิ้น", "Done")}
        </button>
      </div>
    </>
  );
}
