/**
 * Turns a client address into the "network" that per-network rate limits count against.
 * - IPv4 (and IPv4-mapped IPv6 such as ::ffff:203.0.113.5): the address itself.
 * - IPv6: its /64 prefix. One home or phone connection is normally given a whole /64 and can
 *   switch freely between the addresses in it, so counting single IPv6 addresses would let one
 *   person dodge the limit.
 * Anything unparseable is returned unchanged (e.g. "direct", "unknown").
 */
export function networkKey(ip: string): string {
  let a = ip.trim().toLowerCase();
  if (a.startsWith("[") && a.includes("]")) a = a.slice(1, a.indexOf("]")); // [v6]:port
  const zone = a.indexOf("%");
  if (zone >= 0) a = a.slice(0, zone); // fe80::1%eth0
  if (/^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/.test(a)) return a.replace(/:\d+$/, ""); // IPv4, maybe with :port
  if (!a.includes(":") || !/^[0-9a-f:.]+$/.test(a)) return ip.trim();
  const mapped = a.match(/^(?:(?:0{1,4}:){5}|::)ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1];
  const halves = a.split("::");
  if (halves.length > 2) return ip.trim();
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  if (tail.some((p) => p.includes("."))) return ip.trim(); // embedded IPv4 outside ::ffff: — leave as is
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) return ip.trim();
  const groups = [...head, ...Array(halves.length === 2 ? missing : 0).fill("0"), ...tail];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return ip.trim();
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}
