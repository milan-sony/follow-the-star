import { getStars } from "@/src/server/publicData";

/** GET /api/stars — approved wishes only (public projection). Used on load and as the polling fallback. */
export async function GET() {
  const data = await getStars();
  return Response.json(data, { headers: { "Cache-Control": "public, max-age=10, stale-while-revalidate=30" } });
}
