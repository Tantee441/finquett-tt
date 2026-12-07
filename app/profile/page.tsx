import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireSession } from "@/lib/session";
import { nextBillingDate, PLAN_NAME } from "@/lib/api/billing";
import { getSubscription } from "@/lib/billing-server";
import { AppShell } from "@/components/app/AppShell";
import { ListGroup } from "@/components/ui/ListGroup";
import {
  DisplaySettings,
  MyNews,
  PrivacySettings,
  ProfileStats,
} from "@/components/app/profile/ProfileClient";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("โปรไฟล์", "Profile") };
}

export default async function ProfilePage() {
  const t = await getT();
  const session = await requireSession();
  const account = session.phone ? session.phone.replace(/^\+?66(\d{2})(\d{3})(\d{4})$/, "0$1 $2 $3") : session.email ?? "081 234 5678";
  const pro = session.plan === "pro";
  const sub = pro ? await getSubscription(session.userId) : null;
  const trialLeft = sub ? Math.max(0, Math.ceil((new Date(nextBillingDate(sub)).getTime() - Date.now()) / 86400_000)) : 0;
  const usage: [string, string, number][] = pro
    ? [
        [t("ทุกหมวด", "All"), t("หมวดที่ติดตาม", "Followed categories"), 100],
        [t("ทั้งหมด", "All"), t("ข่าวย้อนหลัง", "News archive"), 100],
        [t("เรียลไทม์", "Real time"), t("ข่าวสำคัญมาก", "High-importance news"), 100],
      ]
    : [
        [`${Math.min(session.topics?.length ?? 3, 3)}/3`, t("หมวดที่ติดตาม", "Followed categories"), Math.round((Math.min(session.topics?.length ?? 3, 3) / 3) * 100)],
        [t("7 วัน", "7 days"), t("ข่าวย้อนหลัง", "News archive"), 40],
        [t("2 รอบ", "2 rounds"), t("อัปเดตต่อวัน", "Updates per day"), 60],
      ];

  const planCard = (
    <section
      aria-label={t("แพ็กเกจของคุณ", "Your plan")}
      style={{
        padding: 22,
        borderRadius: 28,
        background:
          "linear-gradient(160deg, rgba(255,255,255,.98), rgba(255,255,255,.78))",
        border: "1px solid rgba(255,255,255,.9)",
        boxShadow: "0 16px 36px rgba(35,60,120,.10)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        }}
      >
        <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{t("แพ็กเกจของคุณ", "Your plan")}</span>
          <b style={{ fontFamily: "var(--font-display)", fontSize: 26 }}>
            {pro ? "Pro" : "Free forever"}
          </b>
        </span>
        <span
          style={{
            height: 26,
            padding: "0 10px",
            borderRadius: 999,
            background: pro ? "rgba(232,123,53,.15)" : "rgba(35,60,120,.08)",
            color: pro ? "#B4561A" : "#233C78",
            fontSize: 12,
            fontWeight: 700,
            lineHeight: "26px",
          }}
        >
          {!pro ? t("ใช้อยู่", "Current") : sub?.cancelAtPeriodEnd ? t("ยกเลิกแล้ว", "Cancelled") : sub?.status === "trialing" ? t(`ทดลองฟรี เหลือ ${trialLeft} วัน`, `Free trial, ${trialLeft} days left`) : t("ใช้อยู่", "Current")}
        </span>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: 10,
        }}
      >
        {usage.map(([v, k, w]) => (
          <div
            key={k}
            style={{
              padding: 14,
              borderRadius: 18,
              background: "#F3F6FB",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <b
              style={{
                fontFamily: "var(--font-display)",
                fontSize: 22,
                lineHeight: 1,
              }}
            >
              {v}
            </b>
            <span
              style={{
                height: 4,
                borderRadius: 9,
                background: "rgba(15,27,51,.08)",
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  display: "block",
                  height: "100%",
                  width: `${w}%`,
                  borderRadius: 9,
                  background: w === 100 && !pro ? "#E87B35" : "#233C78",
                }}
              />
            </span>
            <span style={{ fontSize: 13, color: "#5B6476" }}>{k}</span>
          </div>
        ))}
      </div>
      {!pro && (
        <Link
          href="/pro"
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: 18,
            borderRadius: 22,
            overflow: "hidden",
            background:
              "linear-gradient(140deg, #2B4C9B 0%, #233C78 45%, #0B1A38 100%)",
            color: "#FFFFFF",
            textDecoration: "none",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -70,
              right: -60,
              width: 170,
              height: 170,
              borderRadius: 999,
              background:
                "radial-gradient(closest-side, rgba(232,123,53,.85), rgba(232,123,53,0))",
            }}
          />
          <span
            style={{
              position: "relative",
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 3,
            }}
          >
            <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>
              {t("อัปเกรดเป็น Pro", "Upgrade to Pro")}
            </b>
            <span style={{ fontSize: 13, color: "#C4CEE3" }}>
              {t("ฟรี 15 วัน จากนั้น 99 บาท/เดือน หรือ 790 บาท/ปี", "Free for 15 days, then 99 THB/month or 790 THB/year")}
            </span>
          </span>
          <span
            style={{
              position: "relative",
              flex: "none",
              width: 44,
              height: 44,
              borderRadius: 999,
              background: "#E87B35",
              color: "#0B1A38",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ArrowRight size={20} aria-hidden="true" />
          </span>
        </Link>
      )}
    </section>
  );
  const settings = (
    <>
      <ListGroup
        title={t("บัญชีและแพ็กเกจ", "Account and plan")}
        rows={[
          {
            label: t("ข้อมูลส่วนตัว", "Personal info"),
            value: t("ชื่อ วันเกิด", "Name, birthday"),
            href: "/signup/name",
          },
          {
            label: t("การแจ้งเตือน", "Notifications"),
            value: "06:00, 18:00",
            href: "/notifications/settings",
          },
          {
            label: pro ? t("การชำระเงินและแพ็กเกจ", "Billing and plan") : t("เลือกแพ็กเกจ", "Choose a plan"),
            value: pro ? `Pro ${sub ? PLAN_NAME[sub.plan] : ""}` : "Free forever",
            href: pro ? "/profile/billing" : "/pro",
          },
        ]}
      />
      <DisplaySettings />
      <PrivacySettings />
      <ListGroup
        title={t("นโยบายและข้อกำหนด", "Policies and terms")}
        rows={[
          { label: t("นโยบายความเป็นส่วนตัว", "Privacy policy"), href: "/legal/privacy" },
          { label: t("ข้อกำหนดการใช้งาน", "Terms of use"), href: "/legal/terms" },
          { label: t("ติดต่อเรา", "Contact us"), href: "/legal/privacy#contact" },
        ]}
      />
      <p
        style={{
          margin: 0,
          textAlign: "center",
          fontSize: 12,
          color: "#6B768C",
        }}
      >
        FINQUETT 1.0.0
      </p>
    </>
  );
  const mobile = (
    <div style={{ position: "relative" }}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "24px 20px 16px",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            flex: "none",
            width: 64,
            height: 64,
            borderRadius: 999,
            background: "linear-gradient(135deg, #E87B35, #233C78)",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: 24,
            boxShadow: "0 10px 24px rgba(35,60,120,.2)",
          }}
        >
          {session.nickname.slice(0, 1)}
        </span>
        <div
          style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {session.nickname}
          </h1>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{account}</span>
        </div>
        <span
          style={{
            height: 28,
            padding: "0 12px",
            borderRadius: 999,
            background: pro ? "rgba(232,123,53,.15)" : "rgba(35,60,120,.08)",
            color: pro ? "#B4561A" : "#233C78",
            fontSize: 13,
            fontWeight: 700,
            lineHeight: "28px",
          }}
        >
          {pro ? "Pro" : "Free"}
        </span>
      </header>
      <div
        className="fq-mpad fq-mprofile"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 14,
          paddingTop: 2,
        }}
      >
        {planCard}
        <ProfileStats />
        <MyNews />
        {settings}
      </div>
    </div>
  );

  return (
    <AppShell session={session} active="profile" mobileNav="me" mobile={mobile}>
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          flexWrap: "wrap",
          marginBottom: 24,
        }}
      >
        <span
          style={{
            flex: "none",
            width: 76,
            height: 76,
            borderRadius: 999,
            background: "linear-gradient(140deg, #E87B35, #233C78)",
            color: "#FFFFFF",
            fontFamily: "var(--font-display)",
            fontSize: 30,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 12px 26px rgba(35,60,120,.2)",
          }}
          aria-hidden="true"
        >
          {session.nickname.slice(0, 1)}
        </span>
        <span
          style={{
            flex: "1 1 200px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            {session.nickname}
          </h1>
          <span style={{ fontSize: 14, color: "#5B6476" }}>{account}</span>
        </span>
        <Link
          href="/signup/name"
          style={{
            height: 44,
            padding: "0 18px",
            borderRadius: 999,
            background: "#FFFFFF",
            border: "1px solid rgba(15,27,51,.10)",
            color: "#0F1B33",
            fontSize: 14,
            fontWeight: 600,
            lineHeight: "42px",
            textDecoration: "none",
          }}
        >
          {t("แก้ไขโปรไฟล์", "Edit profile")}
        </Link>
      </header>
      <div className="fq-cols-2">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minWidth: 0,
          }}
        >
          {planCard}
          <ProfileStats />
          <MyNews />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minWidth: 0,
          }}
        >
          {settings}
        </div>
      </div>
    </AppShell>
  );
}
