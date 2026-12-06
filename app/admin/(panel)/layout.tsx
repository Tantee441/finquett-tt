import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { assertAdminAccess } from "@/lib/admin/auth";
import "../admin.css";

export const metadata: Metadata = {
  title: { default: "Backoffice", template: "%s · FINQUETT Backoffice" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await assertAdminAccess();
  return <AdminShell admin={admin}>{children}</AdminShell>;
}
