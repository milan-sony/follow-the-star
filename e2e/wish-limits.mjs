// Many wishes are allowed, but rate limits stop spamming. Usage: node e2e/wish-limits.mjs
// Expect: browser A gets 3 accepted then "rate-limit" (3 per 10 min per browser); browser B, on the same
// network, gets 3 more; browser C (cookie cleared) is then refused by the network limit (6 per 10 min).
// Cleanup afterwards: delete rows whose message starts with "[limit test]".
import { request } from "@playwright/test";
const BASE = process.env.BASE ?? "http://localhost:3000";
let n = 0;
const send = async (ctx, who) => {
  n++;
  const r = await ctx.post(`${BASE}/api/wishes`, { headers: { origin: BASE }, data: { message: `[limit test] wish ${n} of peace from browser ${who}`, category: "peace", elapsedMs: 6000 } });
  const j = await r.json();
  return `${r.status()} ${j.code ?? j.status ?? ""}${r.status() === 429 ? ` "${j.error}"` : ""}`;
};
const [A, B, C] = await Promise.all([request.newContext(), request.newContext(), request.newContext()]);
for (let i = 1; i <= 4; i++) console.log(`browser A, wish ${i}:`, await send(A, "A"));
for (let i = 1; i <= 3; i++) console.log(`browser B, wish ${i}:`, await send(B, "B"));
console.log("browser C, wish 1:", await send(C, "C"));
