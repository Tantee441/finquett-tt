/**
 * Supabase is "on" when its URL and keys are set. Without them the app falls back to the
 * mock adapters (lib/api/mock.ts, cookie session), which the static preview export relies on.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function supabaseEnabled() {
  return !!SUPABASE_URL && !!SUPABASE_ANON_KEY && process.env.PREVIEW_EXPORT !== "1";
}
