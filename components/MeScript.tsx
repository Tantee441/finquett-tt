import { supabaseEnabled } from "@/lib/supabase/env";

/**
 * Renders the signed-in member's state for lib/client-store.ts (Supabase mode only).
 * `<` is escaped so the JSON cannot close the script tag.
 */
export async function MeScript() {
  if (!supabaseEnabled()) return null;
  const { getMeState } = await import("@/lib/server/me-state");
  const { currentProfile, touchActive } = await import("@/lib/server/user");
  const p = await currentProfile();
  if (!p) return null;
  void touchActive(p);
  const state = await getMeState(p);
  const json = JSON.stringify(state).replace(/</g, "\\u003c");
  return <script id="fq-me" type="application/json" dangerouslySetInnerHTML={{ __html: json }} />;
}
