import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { wishInputSchema, moderate, duplicateKey, MIN_FILL_MS } from "@/src/wishes/schema";
import { secretClient } from "@/src/server/supabase";
import { networkKey } from "@/src/wishes/network";

/**
 * POST /api/wishes — the only way a wish enters the database.
 * Checks, in order: same origin → body size/JSON → schema → honeypot/timing → moderation →
 * site-wide caps → rate limits (per browser, then per network) → duplicate → insert as `pending`.
 * Visitors may share as many wishes as they like; the rate limits only stop spamming. Nothing is public until an
 * admin approves it. Raw IPs are never stored, only a salted SHA-256.
 */
const MAX_BODY = 4096;
/** private per-browser id for rate limiting: random, httpOnly, never readable by page scripts; only its salted hash is stored */
const DEVICE_COOKIE = "fts_visitor";
/** Rate limits, enforced atomically in the database (consume_wish_quota). */
const PER_BROWSER = { short: 3, shortWindow: "10 minutes", long: 10, longWindow: "24 hours" };
/** A home, school or church network can hold several people, so this is more generous. */
const PER_NETWORK = { short: 6, shortWindow: "10 minutes", long: 30, longWindow: "24 hours" };
const SLOW_DOWN = "You’ve shared several wishes in a short time. Please wait a few minutes before sending another.";
const DAILY = "Lots of wishes have been shared from here today. Please come back tomorrow to add more light.";

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function sha256(s: string) {
  return createHash("sha256").update(s).digest("hex");
}

/**
 * Site-wide pressure valves. Per-browser and per-network limits can be dodged by a sender with many
 * addresses, so when the whole site is busy (BUSY_*), only networks that haven't sent a wish in the last
 * 24 hours get through: a flood comes from addresses that are already sending, while a normal visitor
 * usually arrives from a quiet one. That way a flood can't lock everyone out. The HARD_* limits are
 * absolute ceilings for every sender, so many quiet networks together still can't flood the site.
 */
const BUSY_PER_10_MIN = Number(process.env.WISH_BUSY_PER_10_MIN) || 100; // env override for testing only
const BUSY_PENDING = 1000;
const HARD_PER_10_MIN = 300;
const HARD_MAX_PENDING = 5000;

/**
 * The client address, from a source the visitor can't forge.
 * - On Vercel the edge overwrites X-Forwarded-For / X-Real-IP with the real address, so either is trusted.
 * - Elsewhere, Next.js keeps whatever X-Forwarded-For the client sent, so only the entry added by our own
 *   reverse proxy counts: with TRUSTED_PROXY_HOPS proxies in front, take that many entries from the right.
 *   If it isn't set, the header is ignored: every visitor shares one bucket and the site-wide caps still apply.
 */
function clientIp(req: NextRequest): string {
  if (process.env.VERCEL === "1") {
    const v = req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for");
    return v?.split(",")[0].trim() || "unknown";
  }
  const hops = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? "", 10);
  if (!(hops >= 1)) return "direct"; // no trusted proxy: any X-Forwarded-For came from the visitor
  const chain = (req.headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return chain[chain.length - hops] ?? "unknown";
}

function deviceId(req: NextRequest): { id: string; isNew: boolean } {
  const v = req.cookies.get(DEVICE_COOKIE)?.value;
  if (v && /^[A-Za-z0-9_-]{32,64}$/.test(v)) return { id: v, isNew: false };
  return { id: randomBytes(24).toString("base64url"), isNew: true };
}

function withDevice(res: Response, dev: { id: string; isNew: boolean }) {
  if (dev.isNew) {
    const secure = process.env.NODE_ENV === "production" && process.env.WISH_INSECURE_COOKIE !== "1" ? "; Secure" : "";
    res.headers.append("Set-Cookie", `${DEVICE_COOKIE}=${dev.id}; Path=/api/wishes; Max-Age=${60 * 60 * 24 * 400}; HttpOnly; SameSite=Lax${secure}`);
  }
  return res;
}

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") === "same-origin";
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { ok: false, error: "This request isn’t allowed." });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json(415, { ok: false, error: "Unsupported request." });

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: "That wish is too long." });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: "Something went wrong reading your wish. Please try again." });
  }

  const parsed = wishInputSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return json(400, { ok: false, error: first?.message && !first.message.startsWith("Invalid") ? first.message : "Please check your wish and try again." });
  }
  const w = parsed.data;

  // Bots fill the hidden field or submit instantly. Answer like a success so they don't adapt,
  // but store nothing.
  if (w.website || w.elapsedMs < MIN_FILL_MS) return json(202, { ok: true, status: "pending" });

  const mod = moderate({ name: w.name, message: w.message });
  if (mod.action === "reject") return json(422, { ok: false, error: mod.message });

  const db = secretClient();
  const salt = process.env.WISH_HASH_SALT ?? "";
  if (!db || salt.length < 32) return json(503, { ok: false, error: "The wishing crib is resting right now. Please try again later." });

  // per network: an IPv4 address, or a whole IPv6 /64 (one connection can switch freely inside it)
  const ipHash = sha256(`${salt}:${networkKey(clientIp(req))}`);
  const contentHash = sha256(`${salt}:msg:${duplicateKey(w.message)}`);
  const dev = deviceId(req);
  const deviceHash = sha256(`${salt}:dev:${dev.id}`);
  const busy = json(503, { ok: false, error: "The wishing crib is resting right now. Please try again later." });

  const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const [recent, pending] = await Promise.all([
    db.from("wishes").select("public_id", { head: true, count: "exact" }).gte("created_at", tenMinAgo),
    db.from("wishes").select("public_id", { head: true, count: "exact" }).eq("status", "pending"),
  ]);
  if (recent.error || pending.error) return busy;
  const siteBusy = json(503, { ok: false, code: "site-busy", error: "Lots of wishes are arriving right now. Please try again in a little while." });
  if ((pending.count ?? 0) >= HARD_MAX_PENDING || (recent.count ?? 0) >= HARD_PER_10_MIN) return siteBusy;
  if ((recent.count ?? 0) >= BUSY_PER_10_MIN || (pending.count ?? 0) >= BUSY_PENDING) {
    const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const mine = await db.from("wishes").select("public_id", { head: true, count: "exact" }).eq("ip_hash", ipHash).gte("created_at", dayAgo);
    if (mine.error) return busy;
    if ((mine.count ?? 0) > 0) return siteBusy;
  }

  // rate limits: this browser first, then its network (a script that drops its cookie still hits the second)
  for (const [key, l] of [[deviceHash, PER_BROWSER], [ipHash, PER_NETWORK]] as const) {
    const q = await db.rpc("consume_wish_quota", { p_ip_hash: key, p_short: l.short, p_short_window: l.shortWindow, p_long: l.long, p_long_window: l.longWindow });
    if (q.error || q.data === "invalid") return busy;
    if (q.data !== "ok") return withDevice(json(429, { ok: false, code: "rate-limit", error: q.data === "long" ? DAILY : SLOW_DOWN }), dev);
  }

  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const dup = await db.from("wishes").select("public_id", { head: true, count: "exact" }).eq("content_hash", contentHash).gte("created_at", since);
  if (dup.error) return json(503, { ok: false, error: "The wishing crib is resting right now. Please try again later." });
  if ((dup.count ?? 0) > 0) return json(409, { ok: false, error: "This wish has already been shared today — it’s waiting to shine." });

  const ins = await db.from("wishes").insert({
    display_name: w.name || null,
    message: w.message,
    category: w.category,
    content_hash: contentHash,
    ip_hash: ipHash,
    device_hash: deviceHash,
    flagged: mod.action === "flag",
    flag_reason: mod.action === "flag" ? mod.reason : null,
  });
  if (ins.error) {
    return json(503, { ok: false, error: "We couldn’t save your wish just now. Please try again." });
  }

  return withDevice(json(201, { ok: true, status: "pending" }), dev);
}
