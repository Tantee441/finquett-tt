import "server-only";
import { redirect } from "next/navigation";
import { supabaseEnabled } from "@/lib/supabase/env";
import { PERMISSIONS } from "./labels";
import type { AdminUser, PermLevel } from "./types";

export type PermKey = (typeof PERMISSIONS)[number]["key"];

/**
 * The signed-in admin. Supabase mode: a Supabase Auth session whose user (or email, for a
 * pending invite) is in `admin_users`. An invite turns `active` on first sign-in.
 * Admins sign in with the same Google/email login as members, at /admin/login.
 * Mock mode: the mock Super Admin, so the UI can be reviewed without a backend.
 */
export async function currentAdmin(): Promise<AdminUser | null> {
  if (!supabaseEnabled()) {
    const { getSnapshot } = await import("./mock");
    return getSnapshot().admins.find((a) => a.id === "adm_01") ?? null;
  }
  const { authUser } = await import("@/lib/server/user");
  const { db } = await import("@/lib/supabase/server");
  const user = await authUser();
  if (!user) return null;
  const email = (user.email ?? "").toLowerCase();
  let { data: row } = await db().from("admin_users").select("*").eq("user_id", user.id).maybeSingle();
  if (!row && email) {
    ({ data: row } = await db().from("admin_users").select("*").eq("email", email).is("user_id", null).maybeSingle());
    if (row) {
      await db().from("admin_users").update({ user_id: user.id, status: "active" }).eq("id", row.id);
      row = { ...row, user_id: user.id, status: "active" };
    }
  }
  if (!row) return null;
  if (!row.last_seen_at || Date.now() - Date.parse(row.last_seen_at) > 300_000) {
    void db().from("admin_users").update({ last_seen_at: new Date().toISOString() }).eq("id", row.id);
  }
  return { id: row.id, name: row.name || row.email, email: row.email, role: row.role, lastSeenAt: row.last_seen_at ?? row.created_at, status: row.status };
}

/** For backoffice pages: redirect to /admin/login when there is no admin session. */
export async function assertAdminAccess(): Promise<AdminUser> {
  const me = await currentAdmin();
  if (!me) redirect("/admin/login?error=forbidden");
  return me;
}

export function levelFor(admin: AdminUser, key: PermKey): PermLevel {
  return PERMISSIONS.find((p) => p.key === key)?.levels[admin.role] ?? "none";
}

/** Write an audit row as this admin (or "ระบบ" for jobs). */
export async function audit(actor: AdminUser | null, action: string, target: string, detail = "") {
  if (!supabaseEnabled()) return;
  const { db } = await import("@/lib/supabase/server");
  await db().from("audit_events").insert({
    actor_id: actor?.id ?? null,
    actor: actor?.name ?? "ระบบ",
    actor_role: actor?.role ?? "admin",
    action,
    target,
    detail,
  });
}
