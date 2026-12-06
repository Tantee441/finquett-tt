import type { AdminUser } from "./types";
import { getSnapshot } from "./mock";

/**
 * Placeholder admin principal for the backoffice shell.
 *
 * TODO(admin-auth): Replace this with a real check before production:
 * 1. Read an admin session cookie (do not reuse the member cookie `fq_session`).
 * 2. Load `admin_users` from Supabase and require status = active.
 * 3. Redirect visitors without a session to `/admin/login`.
 * 4. Enforce `PERMISSIONS` from lib/admin/labels.ts on each mutation.
 *
 * The stub always allows access and returns the mock Super Admin so the UI can be reviewed.
 */
export async function assertAdminAccess(): Promise<AdminUser> {
  const me = getSnapshot().admins.find((a) => a.id === "adm_01");
  if (!me) throw new Error("Missing mock admin principal adm_01");
  return me;
}
