// Saved progress with every place visited and every story opened, so tests can travel freely
// (forward travel is locked until the stories before it are opened).
import { readFileSync } from "node:fs";
const ids = [...readFileSync(new URL("../src/content/stories.ts", import.meta.url), "utf8").matchAll(/^\s+id: "([a-z]{2}-[a-z0-9-]+)",\s*$/gm)].map((m) => m[1]);
export const SEEDED = JSON.stringify({
  state: { progress: { introSeen: true, helpSeen: true, visited: ["nazareth", "bethlehem", "shepherds", "stable", "crib"], discovered: ids, completed: [], wishSubmitted: false, finaleSeen: true }, settings: {} },
  version: 1,
});
export async function seed(target) {
  await target.addInitScript((v) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("fts-v1", v);
      sessionStorage.setItem("seeded", "1");
    }
  }, SEEDED);
}
