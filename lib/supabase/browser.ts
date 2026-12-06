"use client";
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Browser auth client (phone OTP, email link). Never used for data. */
export function browserAuth() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
