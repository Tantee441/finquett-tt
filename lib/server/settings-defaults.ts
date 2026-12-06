import type { AppSettings } from "@/lib/admin/types";

/** First values of the `app_settings` row. Admins change them in /admin/settings. */
export const DEFAULT_SETTINGS: AppSettings = {
  prices: { monthly: 99, yearly: 790, trialDays: 15 },
  limits: {
    free: { topics: 3, historyDays: 7, askPerDay: 10 },
    pro: { topics: null, historyDays: null, askPerDay: null },
  },
  flags: {
    realtimeNews: true,
    financeWrap: true,
    adsForFree: true,
    askAi: true,
    signupOpen: true,
    maintenanceMode: false,
  },
};
