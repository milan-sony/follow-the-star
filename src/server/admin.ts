import "server-only";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sessionClient } from "./supabase";

/**
 * Admin access, checked on the server for every admin page and every admin action.
 * The database enforces the same rule again (RLS + private.is_admin()), so even a bug here
 * could not let a non-admin read or change wishes.
 */
export type AdminState =
  | { kind: "unconfigured" }
  | { kind: "signed-out" }
  | { kind: "denied"; email: string }
  | { kind: "admin"; db: SupabaseClient; userId: string; email: string };

export async function getAdminState(): Promise<AdminState> {
  const db = await sessionClient();
  if (!db) return { kind: "unconfigured" };
  // getUser() asks the Auth server to validate the token (not just decode the cookie)
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) return { kind: "signed-out" };
  const email = data.user.email ?? "";
  const row = await db.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (row.error || !row.data) return { kind: "denied", email };
  return { kind: "admin", db, userId: data.user.id, email };
}

/** For pages: redirect anyone who isn't signed in; return the state so pages can show "access denied". */
export async function requireAdminPage(): Promise<Exclude<AdminState, { kind: "signed-out" }>> {
  const st = await getAdminState();
  if (st.kind === "signed-out") redirect("/admin/login");
  return st;
}

/** For server actions: never trust the caller — re-check on every call. */
export async function assertAdmin(): Promise<Extract<AdminState, { kind: "admin" }>> {
  const st = await getAdminState();
  if (st.kind !== "admin") throw new Error("Not authorised");
  return st;
}
