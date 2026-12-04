import { getContentOverrides } from "@/src/server/publicData";

/** GET /api/content — admin content overrides; the game validates and merges them over its defaults. */
export async function GET() {
  const overrides = await getContentOverrides();
  return Response.json({ overrides }, { headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" } });
}
