import type { Instrumentation } from "next";

/**
 * Server-side observability → Discord (see src/server/alerts.ts). Runs only in the Node.js
 * server runtime. Optionally (ALERT_ON_START=1, for a long-running server) sends a note when the
 * server starts, and always an alert for every server error (coalesced; no stack traces, ids or addresses).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  // Opt-in: on serverless hosts (e.g. Vercel) every cold start would post this, so it is off by default.
  if (process.env.ALERT_ON_START !== "1") return;
  const { alertNow } = await import("@/src/server/alerts");
  await alertNow({ kind: "recovered", key: "server-start", windowMs: 60_000, title: "Server started", description: "The site is up and accepting visitors." });
}

export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { alertNow, safeText } = await import("@/src/server/alerts");
  const e = err as Error & { digest?: string };
  const path = (request.path || "/").split("?")[0];
  await alertNow({
    kind: "error",
    key: `req-error:${context.routeType}:${path}:${(e?.message ?? "").slice(0, 80)}`,
    title: `Server error on ${path}`.slice(0, 200),
    description: safeText(e?.message || "Unknown error", 700),
    fields: [
      { name: "Where", value: `${context.routerKind} · ${context.routeType}`, inline: true },
      { name: "Method", value: request.method, inline: true },
      ...(e?.digest ? [{ name: "Digest", value: safeText(e.digest, 60), inline: true }] : []),
    ],
  });
};
