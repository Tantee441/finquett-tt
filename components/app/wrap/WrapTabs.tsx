"use client";
import { useRouter } from "next/navigation";
import { Segmented } from "@/components/ui/Chips";

export function WrapTabs({ period }: { period: string }) {
  const router = useRouter();
  return (
    <Segmented
      role="tablist"
      label="ช่วงเวลา"
      value={period}
      onChange={(k) => router.push(`/wrap/${k}`)}
      options={[
        { key: "weekly", label: "รายสัปดาห์" },
        { key: "monthly", label: "รายเดือน" },
      ]}
    />
  );
}
