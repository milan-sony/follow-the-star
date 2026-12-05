import "server-only";
import type { NextRequest } from "next/server";

/**
 * The client address, from a source the visitor can't forge.
 * - On Vercel the edge overwrites X-Forwarded-For / X-Real-IP with the real address, so either is trusted.
 * - Elsewhere, Next.js keeps whatever X-Forwarded-For the client sent, so only the entry added by our own
 *   reverse proxy counts: with TRUSTED_PROXY_HOPS proxies in front, take that many entries from the right.
 *   If it isn't set, the header is ignored: every visitor shares one bucket and the site-wide caps still apply.
 */
export function clientIp(req: NextRequest): string {
  if (process.env.VERCEL === "1") {
    const v = req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for");
    return v?.split(",")[0].trim() || "unknown";
  }
  const hops = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "", 10);
  if (!(hops >= 1)) return "direct"; // no trusted proxy: any X-Forwarded-For came from the visitor
  const chain = (req.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return chain[chain.length - hops] ?? "unknown";
}

/** Only pages on this site may call the API (blocks cross-site form posts and other sites' scripts). */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") === "same-origin";
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

