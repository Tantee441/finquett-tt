import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/**
 * Auth client bound to the request cookies. Use it only for auth (getUser, exchangeCode,
 * signOut). Data access goes through `db()` because RLS denies the anon/authenticated roles.
 */
export async function authClient() {
  const jar = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          // Called from a Server Component: the middleware refreshes the session instead.
        }
      },
    },
  });
}

let admin: SupabaseClient | null = null;

/** Service-role client. Server only: never import from a client component. */
export function db(): SupabaseClient {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  admin ??= createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

/** Throw on a Supabase error, return data otherwise. */
export function ok<T>(res: { data: T; error: { message: string } | null }, what = "query"): T {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data;
}
