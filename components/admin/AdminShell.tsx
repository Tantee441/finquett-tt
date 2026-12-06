"use client";

import { supabaseEnabled } from "@/lib/supabase/env";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Calendar,
  CreditCard,
  ExternalLink,
  History,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Menu,
  Newspaper,
  Rss,
  ScrollText,
  Settings,
  Shield,
  Tags,
  ThumbsUp,
  Users,
  Wallet,
  X,
  LogOut,
} from "lucide-react";
import { LogoMark } from "@/components/landing/LogoMark";
import { ROLE_LABEL } from "@/lib/admin/labels";
import type { AdminUser } from "@/lib/admin/types";

const NAV = [
  {
    label: "ภาพรวม",
    items: [{ href: "/admin", label: "แดชบอร์ด", icon: LayoutDashboard }],
  },
  {
    label: "ลูกค้า",
    items: [
      { href: "/admin/members", label: "สมาชิก", icon: Users },
      { href: "/admin/payments", label: "การชำระเงิน", icon: CreditCard },
      { href: "/admin/support", label: "คำร้องเรียน", icon: LifeBuoy },
    ],
  },
  {
    label: "ข่าว",
    items: [
      { href: "/admin/news", label: "ภาพรวมข่าว", icon: Newspaper },
      { href: "/admin/news/schedule", label: "ตารางเผยแพร่", icon: Calendar },
      { href: "/admin/news/history", label: "ประวัติเผยแพร่", icon: History },
      { href: "/admin/news/sources", label: "แหล่งข่าว", icon: Rss },
      { href: "/admin/feedback", label: "ความเห็น AI", icon: ThumbsUp },
      { href: "/admin/topics", label: "หัวข้อ", icon: Tags },
    ],
  },
  {
    label: "การเงิน",
    items: [{ href: "/admin/costs", label: "ต้นทุนและกำไร", icon: Wallet }],
  },
  {
    label: "ระบบ",
    items: [
      { href: "/admin/announcements", label: "ประกาศ", icon: Megaphone },
      { href: "/admin/admins", label: "ผู้ดูแล", icon: Shield },
      { href: "/admin/audit", label: "บันทึกการทำงาน", icon: ScrollText },
      { href: "/admin/settings", label: "ตั้งค่าระบบ", icon: Settings },
    ],
  },
];

const RESERVED = new Set(["items", "schedule", "history", "sources"]);

function isOn(href: string, path: string) {
  if (href === "/admin") return path === "/admin";
  if (href === "/admin/news") {
    if (path === "/admin/news" || path === "/admin/news/items") return true;
    const id = path.match(/^\/admin\/news\/([^/]+)$/)?.[1];
    return Boolean(id && !RESERVED.has(id));
  }
  return path === href || path.startsWith(`${href}/`);
}

export function AdminShell({ admin, children }: { admin: AdminUser; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="adm">
      {open ? <button type="button" className="adm-backdrop" aria-label="ปิดเมนู" onClick={() => setOpen(false)} /> : null}
      <aside className={`adm-side${open ? " is-open" : ""}`}>
        <Link href="/admin" className="adm-brand" onClick={() => setOpen(false)}>
          <LogoMark size={34} />
          <span className="adm-brand-text">
            <b>
              FINQUE<span>TT</span>
            </b>
            <small>Backoffice</small>
          </span>
        </Link>
        {NAV.map((group) => (
          <div key={group.label} className="adm-group">
            <p className="adm-group-label">{group.label}</p>
            {group.items.map((item) => {
              const on = isOn(item.href, path);
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className={`adm-nav-link${on ? " on" : ""}`} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)}>
                  <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  <span className="adm-nav-label">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
        <div className="adm-side-foot">
          <Link href="/" className="adm-nav-link">
            <ExternalLink size={20} strokeWidth={1.8} aria-hidden="true" />
            <span className="adm-nav-label">เปิดแอปผู้ใช้</span>
          </Link>
        </div>
      </aside>
      <div className="adm-main">
        <header className="adm-top">
          <button type="button" className="adm-icon-btn adm-menu" aria-label={open ? "ปิดเมนู" : "เปิดเมนู"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
          </button>
          <p className="adm-preview">{supabaseEnabled() ? "เชื่อมต่อฐานข้อมูลแล้ว" : "ข้อมูลตัวอย่าง · ยังไม่เชื่อม Supabase"}</p>
          <div className="adm-me">
            <span className="adm-avatar" aria-hidden="true">
              {admin.name.slice(0, 1)}
            </span>
            <span>
              <b>{admin.name}</b>
              <small>{ROLE_LABEL[admin.role]}</small>
            </span>
            <a href="/auth/signout?next=/admin/login" className="adm-icon-btn" aria-label="ออกจากระบบ" title="ออกจากระบบ">
              <LogOut size={18} strokeWidth={1.8} />
            </a>
          </div>
        </header>
        <div className="adm-content">{children}</div>
      </div>
    </div>
  );
}
