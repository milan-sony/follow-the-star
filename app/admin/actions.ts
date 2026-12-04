"use server";

/**
 * Admin server actions. Every action re-checks that the caller is a signed-in admin
 * (assertAdmin) and then runs as that user, so the database's RLS rules apply as well.
 * Input is validated here; nothing from the form is trusted.
 */
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { assertAdmin } from "@/src/server/admin";
import { sessionClient } from "@/src/server/supabase";
import { OVERRIDE_KEYS, contentOverridesSchema, type OverrideKey } from "@/src/content/overrides";
import { STORY_BY_ID } from "@/src/content/stories";
import { SCRIPTURE } from "@/src/content/scripture";

export type ActionResult = { ok: boolean; message: string };
export type SignInResult = ActionResult & { email?: string };

/* ---------------- sign in / out ---------------- */

const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(200),
  password: z.string().min(1, "Enter your password.").max(200),
});

export async function signIn(_prev: SignInResult | null, form: FormData): Promise<SignInResult> {
  const typed = String(form.get("email") ?? "").slice(0, 200);
  const parsed = signInSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check your details.", email: typed };
  const db = await sessionClient();
  if (!db) return { ok: false, message: "Supabase isn’t configured on this server.", email: typed };
  const { error } = await db.auth.signInWithPassword(parsed.data);
  // one generic message: don't reveal whether an account exists
  if (error) return { ok: false, message: "That email and password didn’t match an account.", email: typed };
  redirect("/admin");
}

export async function signOut() {
  const db = await sessionClient();
  await db?.auth.signOut();
  redirect("/admin/login");
}

/* ---------------- wishes ---------------- */

const publicId = z.string().uuid();
const MODERATE = { approve: "approved", reject: "rejected", hide: "hidden", unhide: "approved", pending: "pending" } as const;
type ModerateAction = keyof typeof MODERATE;

function afterWishChange() {
  updateTag("stars"); // the public sky / API cache (the admin page refreshes itself via router.refresh)
}

export async function moderateWish(id: string, action: ModerateAction): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!publicId.safeParse(id).success || !(action in MODERATE)) return { ok: false, message: "Invalid request." };
  const { data, error } = await admin.db
    .from("wishes")
    .update({ status: MODERATE[action], reviewed_at: new Date().toISOString(), reviewed_by: admin.userId })
    .eq("public_id", id)
    .select("public_id");
  if (error) {
    if (error.code === "23505") return { ok: false, message: "This visitor already has another active wish, so this one can’t be restored." };
    return { ok: false, message: "Couldn’t update the wish. Please try again." };
  }
  if (!data?.length) return { ok: false, message: "That wish no longer exists." };
  afterWishChange();
  const verb = { approve: "Approved", reject: "Rejected", hide: "Hidden", unhide: "Restored", pending: "Moved back to pending" }[action];
  return { ok: true, message: `${verb}.` };
}

export async function setFeatured(id: string, featured: boolean): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!publicId.safeParse(id).success) return { ok: false, message: "Invalid request." };
  const { data, error } = await admin.db.from("wishes").update({ featured: featured === true }).eq("public_id", id).select("public_id");
  if (error || !data?.length) return { ok: false, message: "Couldn’t update the wish." };
  afterWishChange();
  return { ok: true, message: featured ? "Featured: it shines a little brighter." : "No longer featured." };
}

export async function clearFlag(id: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!publicId.safeParse(id).success) return { ok: false, message: "Invalid request." };
  const { data, error } = await admin.db.from("wishes").update({ flagged: false }).eq("public_id", id).select("public_id");
  if (error || !data?.length) return { ok: false, message: "Couldn’t update the wish." };
  return { ok: true, message: "Flag cleared." };
}

export async function deleteWish(id: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!publicId.safeParse(id).success) return { ok: false, message: "Invalid request." };
  const { data, error } = await admin.db.from("wishes").delete().eq("public_id", id).select("public_id");
  if (error || !data?.length) return { ok: false, message: "Couldn’t delete the wish." };
  afterWishChange();
  return { ok: true, message: "Deleted permanently." };
}

/* ---------------- content ---------------- */

export async function saveContent(key: OverrideKey, json: string): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!OVERRIDE_KEYS.includes(key)) return { ok: false, message: "Unknown content type." };
  if (json.length > 200_000) return { ok: false, message: "That content is too large." };
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { ok: false, message: "Couldn’t read the edited content." };
  }
  const parsed = contentOverridesSchema.shape[key].safeParse(value);
  if (!parsed.success || parsed.data === undefined) {
    const issue = parsed.success ? null : parsed.error.issues[0];
    return { ok: false, message: issue ? `Not saved: ${issue.path.join(" › ") || key}: ${issue.message}` : "Not saved: nothing to save." };
  }
  // only known story / verse ids
  if (key === "stories" && Object.keys(parsed.data as object).some((id) => !(id in STORY_BY_ID))) return { ok: false, message: "Unknown story." };
  if (key === "scripture" && Object.keys(parsed.data as object).some((id) => !(id in SCRIPTURE))) return { ok: false, message: "Unknown verse." };

  const { error } = await admin.db
    .from("content_overrides")
    .upsert({ key, value: parsed.data, updated_at: new Date().toISOString(), updated_by: admin.userId }, { onConflict: "key" });
  if (error) return { ok: false, message: "Couldn’t save. Please try again." };
  updateTag("content");
  return { ok: true, message: "Saved. Visitors will see the change on their next visit." };
}

export async function resetContent(key: OverrideKey): Promise<ActionResult> {
  const admin = await assertAdmin();
  if (!OVERRIDE_KEYS.includes(key)) return { ok: false, message: "Unknown content type." };
  const { error } = await admin.db.from("content_overrides").delete().eq("key", key);
  if (error) return { ok: false, message: "Couldn’t reset. Please try again." };
  updateTag("content");
  return { ok: true, message: "Restored the original content." };
}
