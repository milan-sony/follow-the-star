// Malayalam clip playback + live removal of stars.
import { seed } from "./seed.mjs";
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3000";
const out = "e2e/screenshots";
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await seed(page);
const errors = [], clips = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("response", (r) => r.url().includes("/audio/ml/") && clips.push(`${r.status()} ${r.url().split("/").pop()}`));
for (let i = 0; i < 30; i++) { try { await page.goto(base); break; } catch { await page.waitForTimeout(1000); } }
if (await page.getByTestId("skip-intro").count()) await page.getByTestId("skip-intro").click();
await page.getByTestId("enter-village").click({ timeout: 20000 });
await page.waitForTimeout(3400);
const mary = page.locator('[role=button][aria-label^="Mary’s House"]');
await mary.focus(); await page.keyboard.press("Enter");
await page.waitForTimeout(900);
await page.getByTestId("lang-ml").click();
await page.waitForTimeout(800);
await page.locator('[data-testid="story-listen"], button:has-text("കേൾക്കുക")').first().click();
await page.waitForTimeout(9000);
await page.screenshot({ path: `${out}/20-ml-listen.png` });
console.log("ML CLIPS:", clips.slice(0, 6), "total", clips.length);
console.log("READING:", await page.locator('[data-reading="true"]').count());
await page.keyboard.press("Escape");
await page.keyboard.press("3"); await page.waitForTimeout(3400);
await page.screenshot({ path: `${out}/11-shepherds.png` });
await page.keyboard.press("5"); await page.waitForTimeout(4000);
const count = async () => (await page.getByTestId("star-count").innerText()).replace(/\s+/g, " ");
console.log("READY_FOR_DELETE", await count());
const before = await count(); let after = before; const t0 = Date.now();
while (Date.now() - t0 < 60000) { await page.waitForTimeout(1000); after = await count(); if (after.startsWith("0")) break; }
console.log("REALTIME DELETE:", before, "->", after, `after ${((Date.now() - t0) / 1000).toFixed(1)}s`, "stars:", await page.getByTestId("wish-star").count());
console.log("ERRORS:", JSON.stringify(errors));
await browser.close();
