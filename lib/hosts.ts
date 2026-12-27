/**
 * Production domains (each overridable by env):
 *   finquett.com (+ www)      public website: landing and legal pages
 *   app.finquett.com          the member app
 *   backoffice.finquett.com   the admin backoffice (/admin)
 * Routing only applies when a request arrives on one of these hosts, so localhost and
 * Vercel preview URLs keep serving everything from one origin.
 */
const WEB = (process.env.FQ_WEB_HOST ?? "finquett.com").toLowerCase();
const APP = (process.env.FQ_APP_HOST ?? "app.finquett.com").toLowerCase();
const ADMIN = (process.env.FQ_ADMIN_HOST ?? "backoffice.finquett.com").toLowerCase();

export type HostKind = "web" | "app" | "admin" | null;

export function hostKind(host: string | null | undefined): HostKind {
  const h = (host ?? "").toLowerCase().replace(/:\d+$/, "");
  if (h === WEB || h === `www.${WEB}`) return "web";
  if (h === APP) return "app";
  if (h === ADMIN) return "admin";
  return null;
}

export const HOSTS = { web: WEB, app: APP, admin: ADMIN };

const isAdminPath = (p: string) => p === "/admin" || p.startsWith("/admin/");
const isLegal = (p: string) => p === "/legal" || p.startsWith("/legal/");
const isDownload = (p: string) => /^\/(dowload|download)(\/|$)/.test(p);
const isWebsite = (p: string) => p === "/" || p === "/en" || p.startsWith("/en/") || isLegal(p) || isDownload(p);

/**
 * Which host should serve this path when the request came in on `kind`.
 * Returns null when the current host is right.
 */
export function hostFor(kind: Exclude<HostKind, null>, pathname: string): keyof typeof HOSTS | null {
  if (isAdminPath(pathname)) return kind === "admin" ? null : "admin";
  if (kind === "web") return isWebsite(pathname) ? null : "app";
  if (kind === "admin") return pathname === "/" || pathname === "/login" || isLegal(pathname) ? null : "app";
  return null; // app host serves everything else, legal pages included
}
