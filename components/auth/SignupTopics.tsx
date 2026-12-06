"use client";
import { useRouter } from "next/navigation";
import type { TopicGroup } from "@/lib/api/types";
import { save, setCookie } from "@/lib/client-store";
import { TopicGrid, useTopicSelection } from "./TopicPicker";

export function SignupTopics({ groups }: { groups: TopicGroup[] }) {
  const router = useRouter();
  const { sel, hit, toggle } = useTopicSelection(3, true);
  function done() {
    save("topics", sel);
    setCookie("fq_registered", "1");
    router.push("/welcome");
  }
  return (
    <>
      <h1>สนใจข่าวเรื่องไหน</h1>
      <p className="fq-am-lead">แพ็กเกจ Free เลือกได้ 3 หัวข้อ เปลี่ยนทีหลังได้ที่โปรไฟล์ ผู้ใช้ Pro เลือกได้ไม่จำกัด</p>
      <TopicGrid groups={groups} sel={sel} toggle={toggle} />
      <div className="fq-stickybar">
        <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.4 }}>
          <b style={{ fontSize: 15 }}>เลือกแล้ว {sel.length}/3 หัวข้อ</b>
          <span role="status" style={{ fontSize: 13, color: hit ? "#B4561A" : "#6B768C", fontWeight: hit ? 600 : 400 }}>
            {hit ? "ครบ 3 หัวข้อแล้ว เอาหัวข้อเดิมออกก่อน หรือใช้ Pro" : sel.length === 0 ? "เลือกอย่างน้อย 1 หัวข้อ" : "ข่าวรอบแรกของคุณมาเวลา 18:00 วันนี้"}
          </span>
        </span>
        <button type="button" className="fa-btn primary" style={{ height: 48 }} onClick={done} disabled={sel.length === 0} aria-disabled={sel.length === 0}>
          เสร็จสิ้น
        </button>
      </div>
    </>
  );
}
