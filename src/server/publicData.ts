import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { publicClient } from "./supabase";

/** Public, cached reads. Admin actions expire the tags so changes appear quickly. */

export interface PublicStar {
  id: string; // public_id — never the internal wish id
  name: string | null;
  message: string;
  category: string;
  featured: boolean;
  approvedAt: string;
}

export const STAR_LIMIT = 600;

export async function getStars(): Promise<{ stars: PublicStar[]; total: number; configured: boolean }> {
  "use cache";
  cacheLife("seconds");
  cacheTag("stars");
  const db = publicClient();
  if (!db) return { stars: [], total: 0, configured: false };
  const { data, count, error } = await db
    .from("public_stars")
    .select("public_id, display_name, message, category, featured, approved_at", { count: "exact" })
    .order("featured", { ascending: false })
    .order("approved_at", { ascending: false })
    .limit(STAR_LIMIT);
  if (error || !data) return { stars: [], total: 0, configured: true };
  return {
    configured: true,
    total: count ?? data.length,
    stars: data.map((r) => ({
      id: r.public_id as string,
      name: (r.display_name as string | null) ?? null,
      message: r.message as string,
      category: r.category as string,
      featured: Boolean(r.featured),
      approvedAt: r.approved_at as string,
    })),
  };
}

export async function getContentOverrides(): Promise<Record<string, unknown>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("content");
  const db = publicClient();
  if (!db) return {};
  const { data, error } = await db.from("content_overrides").select("key, value");
  if (error || !data) return {};
  return Object.fromEntries(data.map((r) => [r.key as string, r.value]));
}
