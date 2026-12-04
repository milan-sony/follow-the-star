// Site-wide busy mode. Start the server with WISH_BUSY_PER_10_MIN=2 TRUSTED_PROXY_HOPS=1 so two wishes
// make the site "busy" and networks can be simulated with X-Forwarded-For.
// Expect: network 1 sends 2 (accepted), its 3rd is refused as site-busy; network 2 (quiet) still gets
// one through, then it is refused too. Cleanup: delete rows starting with "[busy test]".
import { request } from "@playwright/test";
const BASE = process.env.BASE ?? "http://localhost:3000";
const send = async (net, n) => {
  const ctx = await request.newContext();
  const r = await ctx.post(`${BASE}/api/wishes`, { headers: { origin: BASE, "x-forwarded-for": net }, data: { message: `[busy test] wish ${n} from ${net}`, category: "peace", elapsedMs: 6000 } });
  const j = await r.json();
  await ctx.dispose();
  return `${r.status()} ${j.code ?? j.status ?? ""}`;
};
console.log("network 1, wish 1:", await send("203.0.113.1", 1));
console.log("network 1, wish 2:", await send("203.0.113.1", 2));
console.log("network 1, wish 3 (site busy now):", await send("203.0.113.1", 3));
console.log("network 2, first wish today:", await send("203.0.113.2", 4));
console.log("network 2, wish 2:", await send("203.0.113.2", 5));
