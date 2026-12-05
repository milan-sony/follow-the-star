import { createHash, randomBytes } from "node:crypto";
import { connection, type NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { CHAT_CHARACTERS, CHAT_LIMITS } from "@/src/chat/characters";
import { cleanText } from "@/src/wishes/schema";
import { networkKey } from "@/src/wishes/network";
import { secretClient } from "@/src/server/supabase";
import { clientIp, sameOrigin } from "@/src/server/request";
import { systemFor } from "@/src/server/chat/prompts";
import { alert, safeText } from "@/src/server/alerts";

/**
 * Character chat on the Nativity stable page (Claude, server-side only).
 *
 * GET  /api/chat → { available } — whether chat is switched on (ANTHROPIC_API_KEY set and the
 *                  database reachable for rate limits). Without a key the chat button is hidden.
 * POST /api/chat → streams the reply as newline-delimited JSON:
 *                  {"t":"text…"}… then {"done":true}, or {"error":"…"} (with "reset":true when
 *                  text already shown must be discarded).
 *
 * Cost and abuse controls: the model, prompts and output cap are fixed here (the browser only
 * picks a character from an allowlist and sends the conversation); same-origin only; message
 * length, conversation length and body size are capped; per-browser, per-network and site-wide
 * limits (in the database, fail closed). Conversations are not stored anywhere.
 */

const MODEL = "claude-opus-5-5";
const MAX_TOKENS = 1500; // includes the model's (adaptive) thinking; replies themselves are ~150 words
const MAX_BODY = 16_000;
const CHAT_COOKIE = "fts_chat";
const PER_BROWSER = { short: 15, shortWindow: "10 minutes", long: 80, longWindow: "24 hours" };
const PER_NETWORK = { short: 40, shortWindow: "10 minutes", long: 250, longWindow: "24 hours" };
const SITE = {
  short: Number(process.env.CHAT_SITE_PER_10_MIN) || 120,
  shortWindow: "10 minutes",
  long: Number(process.env.CHAT_DAILY_LIMIT) || 400,
  longWindow: "24 hours",
};

const RESTING = "The stable is quiet just now — please try chatting again in a little while.";

let client: Anthropic | null = null;
function anthropic(): Anthropic | null {
  const key = process.env.ANTHROPIC_API_KEY ?? "";
  if (!key) return null;
  client ??= new Anthropic({ apiKey: key, maxRetries: 1, timeout: 60_000 });
  return client;
}

function salt() {
  return process.env.WISH_HASH_SALT ?? "";
}

function available() {
  return !!anthropic() && !!secretClient() && salt().length >= 32;
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const bodySchema = z.object({
  character: z.enum(CHAT_CHARACTERS),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(2000),
      }),
    )
    .min(1)
    .max(40),
});

export async function GET() {
  await connection(); // decided per request, never at build time
  return json(200, { available: available() });
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return json(403, { error: "This request isn’t allowed." });
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return json(415, { error: "Unsupported request." });
  const ai = anthropic();
  const db = secretClient();
  if (!ai || !db || salt().length < 32) return json(503, { error: "Chat isn’t available on this copy of the site." });

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { error: "That conversation is too long. Please start a new chat." });
  let parsed;
  try {
    parsed = bodySchema.safeParse(JSON.parse(raw));
  } catch {
    return json(400, { error: "Something went wrong. Please try again." });
  }
  if (!parsed.success) return json(400, { error: "Something went wrong. Please try again." });
  const { character } = parsed.data;

  // keep only the most recent turns, starting with the visitor and alternating
  const msgs = parsed.data.messages.slice(-CHAT_LIMITS.history).map((m) => ({ role: m.role, content: cleanText(m.content) }));
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  const last = msgs[msgs.length - 1];
  if (!last || last.role !== "user" || !last.content) return json(400, { error: "Please type a message." });
  if (last.content.length > CHAT_LIMITS.message) return json(400, { error: `Please keep messages under ${CHAT_LIMITS.message} characters.` });
  for (let i = 0; i < msgs.length; i++) {
    if (msgs[i].role !== (i % 2 === 0 ? "user" : "assistant") || !msgs[i].content) return json(400, { error: "Something went wrong. Please start a new chat." });
  }

  // limits: this browser, its network, then the whole site (only checked for messages that will be sent)
  const cookie = req.cookies.get(CHAT_COOKIE)?.value;
  const dev = cookie && /^[A-Za-z0-9_-]{32,64}$/.test(cookie) ? { id: cookie, isNew: false } : { id: randomBytes(24).toString("base64url"), isNew: true };
  const keys = [
    [sha256(`${salt()}:chat:dev:${dev.id}`), PER_BROWSER, "browser"],
    [sha256(`${salt()}:chat:net:${networkKey(clientIp(req))}`), PER_NETWORK, "network"],
    [sha256(`${salt()}:chat:site`), SITE, "site"],
  ] as const;
  for (const [key, l, scope] of keys) {
    const q = await db.rpc("consume_wish_quota", { p_ip_hash: key, p_short: l.short, p_short_window: l.shortWindow, p_long: l.long, p_long_window: l.longWindow });
    if (q.error || q.data === "invalid") {
      alert({ kind: "error", key: "chat-quota-db", title: "Chat limit check failed", description: safeText(q.error?.message ?? "invalid key") });
      return withCookie(json(503, { error: RESTING }), dev);
    }
    if (q.data !== "ok") {
      if (scope === "site") {
        alert({
          kind: "unusual",
          key: `chat-site-${q.data}`,
          windowMs: 60 * 60_000,
          title: q.data === "long" ? "Chat daily limit reached" : "Chat is very busy",
          description:
            q.data === "long"
              ? `The site-wide chat limit (${SITE.long} messages in 24 hours) was reached, so chat is paused for everyone until the oldest messages age out. Raise CHAT_DAILY_LIMIT if this is real traffic.`
              : `More than ${SITE.short} chat messages in 10 minutes across the site; new messages are paused for a few minutes.`,
        });
        return withCookie(json(429, { error: q.data === "long" ? "So many visitors have chatted today that the stable needs to rest. Please come back tomorrow!" : "Lots of visitors are chatting right now. Please try again in a few minutes." }), dev);
      }
      if (scope === "network") alert({ kind: "unusual", key: "chat-net-limit", windowMs: 30 * 60_000, title: "Chat limit reached by one network", description: "One network sent a lot of chat messages; extra messages were refused." });
      return withCookie(json(429, { error: q.data === "long" ? "You’ve chatted a lot today! Please come back tomorrow to talk again." : "You’re chatting very fast. Please wait a few minutes before the next message." }), dev);
    }
  }

  const enc = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (o: Record<string, unknown>) => controller.enqueue(enc.encode(`${JSON.stringify(o)}\n`));
      let sent = false;
      try {
        const s = ai.beta.messages.stream(
          {
            model: MODEL,
            max_tokens: MAX_TOKENS,
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            output_config: { effort: "low" },
            system: systemFor(character),
            messages: msgs,
          },
          { signal: req.signal },
        );
        for await (const ev of s) {
          if (ev.type === "content_block_delta" && ev.delta.type === "text_delta" && ev.delta.text) {
            sent = true;
            send({ t: ev.delta.text });
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          send({ reset: sent, error: "I’m sorry, I can’t talk about that here. Shall we talk about the night Jesus was born instead?" });
        } else if (!sent) {
          send({ error: "I’m sorry, I lost my words for a moment. Could you ask again?" });
        } else {
          if (final.stop_reason === "max_tokens") send({ t: "…" });
          send({ done: true });
        }
        if (process.env.CHAT_LOG_USAGE === "1") {
          const u = final.usage;
          console.info(`[chat] ${character} in=${u.input_tokens} cache_read=${u.cache_read_input_tokens ?? 0} cache_write=${u.cache_creation_input_tokens ?? 0} out=${u.output_tokens}`);
        }
      } catch (e) {
        if (req.signal.aborted) {
          controller.close();
          return;
        }
        reportError(e);
        send({ reset: sent, error: e instanceof Anthropic.RateLimitError || (e instanceof Anthropic.APIError && e.status === 529) ? "So many people are visiting the stable right now! Please try again in a moment." : RESTING });
      }
      controller.close();
    },
  });

  return withCookie(new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } }), dev);
}

function reportError(e: unknown) {
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
    alert({ kind: "error", key: "chat-auth", windowMs: 60 * 60_000, title: "Claude API key rejected", description: "The chat can't answer: ANTHROPIC_API_KEY is invalid, revoked or lacks access. Check the key and your Anthropic Console billing." });
  } else if (e instanceof Anthropic.RateLimitError) {
    alert({ kind: "warning", key: "chat-429", title: "Claude API rate limit", description: "Anthropic rate-limited the chat. Visitors were asked to try again shortly." });
  } else if (e instanceof Anthropic.BadRequestError) {
    alert({ kind: "error", key: "chat-400", title: "Claude API rejected a chat request", description: safeText(e.message, 500) });
  } else if (e instanceof Anthropic.APIError) {
    alert({ kind: e.status === 529 || (e.status ?? 0) >= 500 ? "warning" : "error", key: `chat-api-${e.status ?? "x"}`, title: `Claude API error ${e.status ?? ""}`.trim(), description: safeText(e.message, 500) });
  } else {
    alert({ kind: "error", key: "chat-unknown", title: "Chat failed", description: safeText(e instanceof Error ? e.message : String(e), 500) });
  }
}

function withCookie(res: Response, dev: { id: string; isNew: boolean }) {
  if (dev.isNew) {
    const secure = process.env.NODE_ENV === "production" && process.env.WISH_INSECURE_COOKIE !== "1" ? "; Secure" : "";
    res.headers.append("Set-Cookie", `${CHAT_COOKIE}=${dev.id}; Path=/api/chat; Max-Age=${60 * 60 * 24 * 400}; HttpOnly; SameSite=Lax${secure}`);
  }
  return res;
}
