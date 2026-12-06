import "server-only";
import { cache } from "react";
import type { AppSettings } from "@/lib/admin/types";
import { db } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS } from "./settings-defaults";

/** The single app_settings row merged over the defaults (prices, limits, flags). */
export const getSettings = cache(async (): Promise<AppSettings> => {
  const { data } = await db().from("app_settings").select("data").eq("id", 1).maybeSingle();
  const d = (data?.data ?? {}) as Partial<AppSettings>;
  return {
    prices: { ...DEFAULT_SETTINGS.prices, ...d.prices },
    limits: {
      free: { ...DEFAULT_SETTINGS.limits.free, ...d.limits?.free },
      pro: { ...DEFAULT_SETTINGS.limits.pro, ...d.limits?.pro },
    },
    flags: { ...DEFAULT_SETTINGS.flags, ...d.flags },
  };
});
