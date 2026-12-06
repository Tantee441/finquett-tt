"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/news", label: "ภาพรวม" },
  { href: "/admin/news/items", label: "รายการทั้งหมด" },
  { href: "/admin/news/schedule", label: "ตารางเผยแพร่" },
  { href: "/admin/news/history", label: "ประวัติที่เผยแพร่" },
  { href: "/admin/news/sources", label: "แหล่งข่าว" },
];

const RESERVED = new Set(["items", "schedule", "history", "sources"]);

function on(href: string, path: string) {
  if (href === "/admin/news") return path === "/admin/news";
  if (href === "/admin/news/items") {
    if (path === href) return true;
    const id = path.match(/^\/admin\/news\/([^/]+)$/)?.[1];
    return Boolean(id && !RESERVED.has(id));
  }
  return path === href || path.startsWith(`${href}/`);
}

export function NewsNav() {
  const path = usePathname();
  return (
    <nav className="adm-subnav" aria-label="ส่วนข่าว">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={on(l.href, path) ? "on" : undefined} aria-current={on(l.href, path) ? "page" : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
