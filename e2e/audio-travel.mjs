// Records the site's audio output while travelling between places and reports clipping / clicks.
import { chromium } from "@playwright/test";
import { seed } from "./seed.mjs";
const base = "http://localhost:3000";
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.addInitScript(() => {
  window.__audio = { peak: 0, maxJump: 0, clipped: 0, blocks: 0, jumps: [], t0: 0 };
  const orig = AudioNode.prototype.connect;
  const taps = new WeakMap();
  AudioNode.prototype.connect = function (dest, ...rest) {
    const ctx = this.context;
    if (dest === ctx.destination && !taps.has(ctx)) {
      const sp = ctx.createScriptProcessor(2048, 2, 2);
      let last = 0;
      sp.onaudioprocess = (e) => {
        const d = e.inputBuffer.getChannelData(0);
        const s = window.__audio;
        s.blocks++;
        for (let i = 0; i < d.length; i++) {
          const v = d[i];
          const a = Math.abs(v);
          if (a > s.peak) s.peak = a;
          if (a >= 0.999) s.clipped++;
          const j = Math.abs(v - last);
          if (j > s.maxJump) s.maxJump = j;
          if (j > 0.25) s.jumps.push({ t: +ctx.currentTime.toFixed(2), j: +j.toFixed(3) });
          last = v;
        }
      };
      orig.call(this, sp);
      orig.call(sp, ctx.destination);
      taps.set(ctx, sp);
      // keep the normal connection as well? no: the tap passes nothing through, so route the real signal too
    }
    return orig.call(this, dest, ...rest);
  };
});
await seed(page);
for (let i = 0; i < 30; i++) { try { await page.goto(base); break; } catch { await page.waitForTimeout(1000); } }
if (await page.getByTestId("skip-intro").count()) await page.getByTestId("skip-intro").click();
await page.getByTestId("enter-village").click({ timeout: 20000 });
await page.waitForTimeout(6000);
const marks = [];
for (const key of ["1", "3", "4", "2", "5", "2"]) {
  marks.push(await page.evaluate(() => ({ blocks: window.__audio.blocks })));
  await page.keyboard.press(key);
  await page.waitForTimeout(7000);
}
const r = await page.evaluate(() => window.__audio);
console.log(`audio blocks recorded: ${r.blocks} (~${((r.blocks * 2048) / 44100).toFixed(0)} s at 44.1 kHz), 6 trips`);
console.log(`peak level: ${r.peak.toFixed(3)} (1.0 = clipping), clipped samples: ${r.clipped}`);
console.log(`largest sample-to-sample jump: ${r.maxJump.toFixed(3)}; jumps > 0.25: ${r.jumps.length}`, JSON.stringify(r.jumps.slice(0, 8)));
console.log("errors", JSON.stringify(errors));
await browser.close();
