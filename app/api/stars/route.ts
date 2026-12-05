import { getStarPage, getStars } from "@/src/server/publicData";
import { WISH_CATEGORIES } from "@/src/wishes/schema";

/**
 * GET /api/stars — approved wishes only (public projection).
 * - no query: the sky set (newest + featured), used on load and as the polling fallback
 * - ?list=1&page=N&q=text&category=c: one page of the "Browse wishes" list
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("list") === "1") {
    const page = Math.min(10_000, Math.max(0, Number.parseInt(url.searchParams.get("page") ?? "0", 10) || 0));
    const q = (url.searchParams.get("q") ?? "").slice(0, 120);
    const c = url.searchParams.get("category");
    const category = c && (WISH_CATEGORIES as readonly string[]).includes(c) ? c : null;
    const data = await getStarPage(page, q, category);
    return Response.json(data, { headers: { "Cache-Control": "public, max-age=10, stale-while-revalidate=30" } });
  }
  const data = await getStars();
  return Response.json(data, { headers: { "Cache-Control": "public, max-age=10, stale-while-revalidate=30" } });
}
