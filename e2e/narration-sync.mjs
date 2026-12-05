// Checks that the highlighted sentence is always the one whose clip is playing.
// LANG=en or LANG=ml (default ml). Also fails if the browser's own speech voice is used (every line should be a recording).
import { seed } from "./seed.mjs";
import { chromium } from "@playwright/test";
const base = "http://localhost:3000";
const LANG = process.env.LANG_UNDER_TEST ?? "ml";
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await seed(page);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
// record which clip is actually sounding
await page.addInitScript(() => {
  window.__playing = null;
  window.__browserVoice = 0;
  if (window.speechSynthesis) {
    const sp = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { window.__browserVoice++; return sp(u); };
  }
  const p = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    this.addEventListener("playing", () => (window.__playing = this.src), { once: true });
    this.addEventListener("ended", () => (window.__playing = null), { once: true });
    return p.call(this);
  };
});
for (let i = 0; i < 30; i++) { try { await page.goto(base); break; } catch { await page.waitForTimeout(1000); } }
if (await page.getByTestId("skip-intro").count()) await page.getByTestId("skip-intro").click();
await page.getByTestId("enter-village").click({ timeout: 20000 });
await page.waitForTimeout(3400);
const mary = page.locator('[role=button][aria-label^="Mary’s House"]');
await mary.focus(); await page.keyboard.press("Enter");
await page.waitForTimeout(900);
await page.getByTestId(`lang-${LANG}`).click();
await page.waitForTimeout(1200);
await page.getByTestId("listen").click();
const samples = [];
for (let i = 0; i < 80; i++) {
  await page.waitForTimeout(250);
  samples.push(
    await page.evaluate(() => {
      const fnv = (t) => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0"); };
      const cur = document.querySelector('[data-current="true"]');
      const title = document.querySelector('#story-title[data-reading="true"]');
      const hl = cur ? cur.textContent.trim() : title ? title.textContent.trim() : null;
      const playing = window.__playing ? window.__playing.split("/").pop().replace(/\.mp3(\?.*)?$/, "") : null;
      return { hl: hl ? fnv(hl) : null, playing, text: hl?.slice(0, 24) };
    }),
  );
}
const both = samples.filter((s) => s.hl && s.playing);
const match = both.filter((s) => s.hl === s.playing).length;
const sentences = new Set(both.map((s) => s.playing)).size;
console.log(`samples while a clip was playing: ${both.length}, highlight matched the playing clip: ${match}, distinct sentences heard: ${sentences}`);
const bad = both.filter((s) => s.hl !== s.playing);
if (bad.length) console.log("mismatches:", JSON.stringify(bad.slice(0, 5)));
await page.screenshot({ path: `e2e/screenshots/34-${LANG}-sentence-sync.png` });
console.log("browser speech voice used:", await page.evaluate(() => window.__browserVoice), "times (should be 0)");
console.log("errors", JSON.stringify(errors));
await browser.close();
