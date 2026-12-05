// Forged X-Forwarded-For headers must not create new "networks". Run against `next start` with no
// TRUSTED_PROXY_HOPS: every request below falls into the same bucket; all 6 are accepted and a 7th is refused (6 per 10 min).
// Cleanup: delete rows whose message starts with "[ip test]".
import { request } from "@playwright/test";
const BASE = process.env.BASE ?? "http://localhost:3000";
const out = [];
for (let i = 1; i <= 6; i++) {
  const ctx = await request.newContext(); // fresh browser each time: no cookie
  const r = await ctx.post(`${BASE}/api/wishes`, {
    headers: { origin: BASE, "x-forwarded-for": `203.0.113.${i}`, "x-real-ip": `198.51.100.${i}` },
    data: { message: `[ip test] wish number ${i} with a forged address`, category: "peace", elapsedMs: 6000 },
  });
  const j = await r.json();
  out.push(`${i}: ${r.status()} ${j.code ?? j.status ?? ""}`);
  await ctx.dispose();
}
console.log(out.join("\n"));
