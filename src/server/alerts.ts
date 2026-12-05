import "server-only";
import { after } from "next/server";

/**
 * Discord alerts for the site owner (DISCORD_WEBHOOK_URL, server-only — never NEXT_PUBLIC_).
 *
 * - Colour-coded embeds: error (red), warning (orange), unusual activity (purple),
 *   new wish (gold), info (blue), recovered (green).
 * - Sent after the response with `after()`, so an alert can never slow down or break a request.
 * - Coalesced: the same alert key is sent at most once per window; repeats in between are
 *   counted and reported with the next one ("+4 more like this"), and there's an overall cap,
 *   so a wish flood or an error loop can't spam the channel.
 * - Never includes IP addresses, internal database ids, keys or stack traces. Visitor text is
 *   escaped so it can't ping anyone (allowed_mentions is empty as well).
 */

export type AlertKind = "error" | "warning" | "unusual" | "wish" | "info" | "recovered";

const COLOUR: Record<AlertKind, number> = {
  error: 0xe74c3c,
  warning: 0xf39c12,
  unusual: 0x9b59b6,
  wish: 0xe8b84a,
  info: 0x3498db,
  recovered: 0x2ecc71,
};

const LABEL: Record<AlertKind, string> = {
  error: "🔴 Error",
  warning: "🟠 Warning",
  unusual: "🟣 Unusual activity",
  wish: "⭐ New wish",
  info: "🔵 Info",
  recovered: "🟢 Recovered",
};

export interface Alert {
  kind: AlertKind;
  /** groups repeats: the same key is sent at most once per `windowMs` */
  key: string;
  title: string;
  description?: string;
  fields?: { name: string; value: string; inline?: boolean }[];
  /** add a link to the admin wishes page */
  adminLink?: boolean;
  windowMs?: number;
}

const DEFAULT_WINDOW = 5 * 60_000;
const GLOBAL_PER_10_MIN = 30;

const recent = new Map<string, { last: number; suppressed: number }>();
let sentTimes: number[] = [];

export function webhookUrl(): string | null {
  const u = process.env.DISCORD_WEBHOOK_URL ?? "";
  return /^https:\/\/(discord\.com|discordapp\.com|ptb\.discord\.com|canary\.discord\.com)\/api\/webhooks\/\d+\/[\w-]+$/.test(u) ? u : null;
}

/** Make visitor/error text safe to show: no markdown tricks, no @everyone, no links that embed, length-capped. */
export function safeText(s: string, max = 900): string {
  const t = s
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .replace(/([\\`*_~|>#\[\]()-])/g, "\\$1")
    .replace(/@/g, "@​")
    .replace(/https?:\/\//gi, (m) => m.replace("//", "/​/"));
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** Decide whether to send now (coalescing) — returns the number of suppressed repeats to report, or null to skip. */
function admit(a: Alert, now: number): number | null {
  const win = a.windowMs ?? DEFAULT_WINDOW;
  const r = recent.get(a.key);
  if (r && now - r.last < win) {
    r.suppressed++;
    return null;
  }
  sentTimes = sentTimes.filter((t) => now - t < 10 * 60_000);
  if (sentTimes.length >= GLOBAL_PER_10_MIN) {
    if (r) r.suppressed++;
    else recent.set(a.key, { last: now - win, suppressed: 1 }); // report later
    return null;
  }
  const suppressed = r?.suppressed ?? 0;
  recent.set(a.key, { last: now, suppressed: 0 });
  sentTimes.push(now);
  if (recent.size > 500) {
    for (const [k, v] of recent) if (now - v.last > 60 * 60_000) recent.delete(k);
  }
  return suppressed;
}

export function buildPayload(a: Alert, suppressed: number) {
  const fields = [...(a.fields ?? [])].slice(0, 10).map((f) => ({ name: f.name.slice(0, 250), value: (f.value || "—").slice(0, 1000), inline: f.inline ?? false }));
  if (suppressed > 0) fields.push({ name: "Repeats", value: `+${suppressed} more like this since the last alert`, inline: false });
  if (a.adminLink) fields.push({ name: "Review", value: `${siteUrl()}/admin/wishes`, inline: false });
  return {
    username: "Follow the Star",
    allowed_mentions: { parse: [] as string[] },
    embeds: [
      {
        title: `${LABEL[a.kind]} · ${a.title}`.slice(0, 250),
        description: a.description?.slice(0, 3500),
        color: COLOUR[a.kind],
        fields,
        timestamp: new Date().toISOString(),
        footer: { text: siteUrl().replace(/^https?:\/\//, "") },
      },
    ],
  };
}

async function post(url: string, body: unknown) {
  try {
    const ctl = AbortSignal.timeout(5000);
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal: ctl });
    if (!res.ok && res.status !== 429) console.warn(`[alerts] Discord answered ${res.status}`);
  } catch {
    console.warn("[alerts] could not reach Discord");
  }
}

/** Queue an alert (sent after the current response). Safe to call anywhere on the server; a no-op without a webhook. */
export function alert(a: Alert) {
  const url = webhookUrl();
  if (!url) return;
  const suppressed = admit(a, Date.now());
  if (suppressed === null) return;
  const body = buildPayload(a, suppressed);
  try {
    after(() => post(url, body));
  } catch {
    // outside a request (e.g. instrumentation): send directly, without waiting
    void post(url, body);
  }
}

/** Send immediately and wait (used by instrumentation's onRequestError, which must await its work). */
export async function alertNow(a: Alert) {
  const url = webhookUrl();
  if (!url) return;
  const suppressed = admit(a, Date.now());
  if (suppressed === null) return;
  await post(url, buildPayload(a, suppressed));
}
