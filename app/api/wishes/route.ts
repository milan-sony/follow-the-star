import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { wishInputSchema, moderate, duplicateKey, MIN_FILL_MS } from "@/src/wishes/schema";
import { secretClient } from "@/src/server/supabase";

/**
 * POST /api/wishes — the only way a wish enters the database.
 * Checks, in order: same origin → body size/JSON → schema → honeypot/timing → moderation →
 * one wish per person (per-browser id, plus a per-network cap) → rate limit (per hashed IP) →
 * duplicate → insert as `pending`. Nothing is public until an
 * admin approves it. Raw IPs are never stored, only a salted SHA-256.
 */
const MAX_BODY = 4096;
/** private per-browser id: random, httpOnly, never readable by page scripts; only its salted hash is stored */
const DEVICE_COOKIE = "fts_visitor";
/**
 * A home, school or church network can hold several people, so this is generous and resets
 * daily; it stops one person from clearing cookies to post again and again.
 */
const MAX_PER_NETWORK_PER_DAY = 5;
const ONE_WISH = "You’ve already shared your Christmas wish. Thank you, your light is in the sky!";

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function sha256(s: string) {
  return createHash("sha256").update(s).digest("hex");
}

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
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

/** Status of active (not rejected) wishes from this browser. */
async function hasActiveWish(deviceHash: string) {
  const db = secretClient();
  if (!db) return null;
  const r = await db.from("wishes").select("public_id", { head: true, count: "exact" }).eq("device_hash", deviceHash).neq("status", "rejected");
  return r.error ? null : (r.count ?? 0) > 0;
}

/** GET /api/wishes — whether this browser has already shared its wish (so the form can say so up front). */
export async function GET(req: NextRequest) {
  const salt = process.env.WISH_HASH_SALT ?? "";
  const dev = deviceId(req);
  if (dev.isNew || salt.length < 32) return withDevice(json(200, { shared: false }), dev);
  const shared = await hasActiveWish(sha256(`${salt}:dev:${dev.id}`));
  return withDevice(json(200, { shared: shared === true }), dev);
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

  const ipHash = sha256(`${salt}:${clientIp(req)}`);
  const contentHash = sha256(`${salt}:msg:${duplicateKey(w.message)}`);
  const dev = deviceId(req);
  const deviceHash = sha256(`${salt}:dev:${dev.id}`);
  const busy = json(503, { ok: false, error: "The wishing crib is resting right now. Please try again later." });

  // one wish per person
  if (!dev.isNew) {
    const already = await hasActiveWish(deviceHash);
    if (already === null) return busy;
    if (already) return json(409, { ok: false, code: "already-shared", error: ONE_WISH });
  }
  const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const net = await db.from("wishes").select("public_id", { head: true, count: "exact" }).eq("ip_hash", ipHash).neq("status", "rejected").gte("created_at", dayAgo);
  if (net.error) return busy;
  if ((net.count ?? 0) >= MAX_PER_NETWORK_PER_DAY)
    return withDevice(json(429, { ok: false, code: "network-limit", error: "Several wishes have already been shared from this network today. Please try again tomorrow." }), dev);

  const quota = await db.rpc("consume_wish_quota", { p_ip_hash: ipHash });
  if (quota.error) return json(503, { ok: false, error: "The wishing crib is resting right now. Please try again later." });
  if (quota.data !== true) return json(429, { ok: false, error: "You’ve shared several wishes already. Please wait a little before sending another." });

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
    // unique index: a second tab raced the first
    if (ins.error.code === "23505") return withDevice(json(409, { ok: false, code: "already-shared", error: ONE_WISH }), dev);
    return json(503, { ok: false, error: "We couldn’t save your wish just now. Please try again." });
  }

  return withDevice(json(201, { ok: true, status: "pending" }), dev);
}
