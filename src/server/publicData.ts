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

/** Stars loaded for the sky (newest + featured first). The list pages through every wish via getStarPage. */
export const STAR_LIMIT = 1500;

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

export const PAGE_SIZE = 24;

const toPublic = (r: Record<string, unknown>): PublicStar => ({
  id: r.public_id as string,
  name: (r.display_name as string | null) ?? null,
  message: r.message as string,
  category: r.category as string,
  featured: Boolean(r.featured),
  approvedAt: r.approved_at as string,
});

/** Search text is untrusted: keep letters, numbers, spaces and simple punctuation only, so it
 *  can't break out of the PostgREST filter (commas, brackets, wildcards and quotes are dropped). */
export function cleanSearch(q: string): string {
  return q
    .normalize("NFKC")
    .replace(/[^\p{L}\p{M}\p{N}\s'’.!?-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

/** One page of approved wishes for the "Browse wishes" list: newest first, optional search and category. */
export async function getStarPage(page: number, q: string, category: string | null): Promise<{ stars: PublicStar[]; total: number; page: number; pages: number; configured: boolean }> {
  "use cache";
  cacheLife("seconds");
  cacheTag("stars");
  const db = publicClient();
  if (!db) return { stars: [], total: 0, page: 0, pages: 0, configured: false };
  const safe = cleanSearch(q);
  const build = (head = false) => {
    let query = db.from("public_stars").select("public_id, display_name, message, category, featured, approved_at", { count: "exact", head });
    if (category) query = query.eq("category", category);
    if (safe) {
      const pat = `*${safe.replace(/\./g, " ").trim()}*`;
      query = query.or(`message.ilike.${pat},display_name.ilike.${pat}`);
    }
    return query;
  };
  const fetchPage = (p: number) =>
    build()
      .order("featured", { ascending: false })
      .order("approved_at", { ascending: false })
      .range(p * PAGE_SIZE, p * PAGE_SIZE + PAGE_SIZE - 1);
  let at = Math.max(0, page);
  let res = await fetchPage(at);
  if (at > 0 && (res.error || !res.data?.length)) {
    // the list shrank (or the page number is too high): show the last page that exists
    const { count } = await build(true);
    at = Math.max(0, Math.ceil((count ?? 0) / PAGE_SIZE) - 1);
    res = await fetchPage(at);
  }
  const { data, count, error } = res;
  if (error || !data) return { stars: [], total: 0, page: 0, pages: 0, configured: true };
  const total = count ?? data.length;
  return { configured: true, stars: data.map(toPublic), total, page: at, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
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
