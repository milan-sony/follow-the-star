import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { io } from "next/cache";

/**
 * Supabase clients for server code only. The `server-only` import makes the build fail if
 * this module is ever pulled into a client bundle, so the secret key cannot leak.
 */
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const PUBLISHABLE = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const SECRET = process.env.SUPABASE_SECRET_KEY ?? "";

export const publicConfigured = () => Boolean(URL && PUBLISHABLE);
export const secretConfigured = () => Boolean(URL && SECRET);

const noSession = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

/** Anonymous, RLS-bound client for reading public data from the server (no cookies). */
export function publicClient(): SupabaseClient | null {
  return publicConfigured() ? createClient(URL, PUBLISHABLE, noSession) : null;
}

/** Bypasses RLS. Only for the wish submission route (insert + rate-limit RPC). */
export function secretClient(): SupabaseClient | null {
  return secretConfigured() ? createClient(URL, SECRET, noSession) : null;
}

/** Cookie-session client for the admin area; every query runs as the signed-in user (RLS). */
export async function sessionClient(): Promise<SupabaseClient | null> {
  if (!publicConfigured()) return null;
  const store = await cookies();
  // supabase-js reads the clock when the client starts; keep that out of the prerendered shell
  await io();
  return createServerClient(URL, PUBLISHABLE, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          /* called from a Server Component: the proxy refreshes the session instead */
        }
      },
    },
  });
}
