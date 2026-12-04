// One wish per browser; another browser on the same network may still share; usage: node e2e/wish-limits.mjs [step2]
import { request } from "@playwright/test";
const BASE = "http://localhost:3000";
const send = async (ctx, m) => {
  const r = await ctx.post(`${BASE}/api/wishes`, { headers: { origin: BASE }, data: { message: m, category: "peace", elapsedMs: 6000 } });
  const j = await r.json();
  return `${r.status()} ${j.code ?? j.status ?? ""}`;
};
if (process.argv[2] !== "step2") {
  const A = await request.newContext(), B = await request.newContext();
  console.log("browser A, first wish:", await send(A, "[limit test] A wish of peace from browser A"));
  console.log("browser B (cookies cleared / another person, same network):", await send(B, "[limit test] A wish of peace from browser B"));
  console.log("browser A again:", await send(A, "[limit test] Another wish from browser A"));
} else {
  const C = await request.newContext();
  console.log("browser C after network reached 5 today:", await send(C, "[limit test] A wish from browser C"));
}
