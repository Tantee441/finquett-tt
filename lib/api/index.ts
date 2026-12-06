// Single entry point for data. Supabase when configured, the JSON mock otherwise.
import { supabaseEnabled } from "@/lib/supabase/env";
import { api as mockApi } from "./mock";
import { supabaseApi } from "./supabase";

export const api: typeof mockApi = supabaseEnabled() ? (supabaseApi as unknown as typeof mockApi) : mockApi;
export type * from "./types";
