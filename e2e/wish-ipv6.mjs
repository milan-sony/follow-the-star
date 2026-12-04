// IPv6 rotation: seven different addresses inside one /64 count as one network, so the 7th wish is
// refused by the per-network limit (6 per 10 minutes). A different /64 still gets through.
// Start the server with TRUSTED_PROXY_HOPS=1. Cleanup: delete rows starting with "[ipv6 test]".
import { request } from "@playwright/test";
const BASE = process.env.BASE ?? "http://localhost:3000";
const send = async (ip, n) => {
  const ctx = await request.newContext(); // fresh browser, no cookie
  const r = await ctx.post(`${BASE}/api/wishes`, { headers: { origin: BASE, "x-forwarded-for": ip }, data: { message: `[ipv6 test] wish ${n}`, category: "peace", elapsedMs: 6000 } });
  const j = await r.json();
  await ctx.dispose();
  return `${r.status()} ${j.code ?? j.status ?? ""}`;
};
for (let i = 1; i <= 7; i++) console.log(`2001:db8:aa:1::${i.toString(16)}${i * 7}`.padEnd(28), await send(`2001:db8:aa:1::${i.toString(16)}${i * 7}`, i));
console.log("2001:db8:aa:2::1 (other /64)".padEnd(28), await send("2001:db8:aa:2::1", 8));
