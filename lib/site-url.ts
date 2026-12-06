/**
 * Origin used as `metadataBase` so Open Graph and Twitter image URLs are absolute.
 *
 * Resolution order:
 * 1. NEXT_PUBLIC_SITE_URL
 * 2. VERCEL_PROJECT_PRODUCTION_URL (no protocol on Vercel — https is added)
 * 3. VERCEL_URL
 * 4. http://localhost:3000 only while developing (`next dev`)
 *
 * A production build (`next build` sets NODE_ENV=production) never falls back to
 * localhost. If none of the env vars are present, the canonical site is used.
 */
const CANONICAL_ORIGIN = "https://www.finquett.com";
const LOCAL_DEV_ORIGIN = "http://localhost:3000";

export function normalizeSiteUrl(raw: string | undefined): URL | null {
  const value = raw?.trim();
  if (!value) return null;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname) return null;
    return url;
  } catch {
    return null;
  }
}

export function resolveSiteUrl(
  env: {
    NEXT_PUBLIC_SITE_URL?: string;
    VERCEL_PROJECT_PRODUCTION_URL?: string;
    VERCEL_URL?: string;
    NODE_ENV?: string;
  } = {
    // Direct `process.env.*` reads so Next includes these keys in the server bundle.
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
    VERCEL_URL: process.env.VERCEL_URL,
    NODE_ENV: process.env.NODE_ENV,
  },
): URL {
  const configured =
    normalizeSiteUrl(env.NEXT_PUBLIC_SITE_URL) ??
    normalizeSiteUrl(env.VERCEL_PROJECT_PRODUCTION_URL) ??
    normalizeSiteUrl(env.VERCEL_URL);
  if (configured) return configured;
  if (env.NODE_ENV === "production") return new URL(CANONICAL_ORIGIN);
  return new URL(LOCAL_DEV_ORIGIN);
}
