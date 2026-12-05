import { connection } from "next/server";
import { publicClient } from "@/src/server/supabase";

/**
 * GET /api/health — for the uptime monitor (UptimeRobot). 200 when the site and its database
 * answer, 503 otherwise. Returns no details (no versions, hosts or errors).
 */
export async function GET() {
  await connection(); // always run at request time, never prerendered or cached
  const db = publicClient();
  let ok = !!db;
  if (db) {
    const res = await Promise.race([
      db.from("public_stars").select("public_id", { head: true, count: "estimated" }).limit(1),
      new Promise<{ error: Error }>((r) => setTimeout(() => r({ error: new Error("timeout") }), 4000)),
    ]);
    ok = !res.error;
  }
  return Response.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
