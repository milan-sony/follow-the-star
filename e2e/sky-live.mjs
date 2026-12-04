// Wishing-sky check: renders stars, opens a star card, waits for a realtime approval, then finale.
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3000";
const out = "e2e/screenshots";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
for (let i = 0; i < 30; i++) { try { await page.goto(base); break; } catch { await page.waitForTimeout(1000); } }
await page.getByTestId("skip-intro").click();
await page.getByTestId("enter-village").click({ timeout: 20000 });
await page.waitForTimeout(3000);
await page.keyboard.press("3"); await page.waitForTimeout(3400);
await page.screenshot({ path: `${out}/11-shepherds.png` });
await page.keyboard.press("4"); await page.waitForTimeout(3000);
await page.keyboard.press("5"); await page.waitForTimeout(4000);
const count = async () => (await page.getByTestId("star-count").innerText()).replace(/\s+/g, " ");
console.log("SKY:", await count(), "stars rendered:", await page.getByTestId("wish-star").count());
await page.screenshot({ path: `${out}/12-crib.png` });
await page.getByTestId("wish-star").nth(3).click();
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/12b-star-card.png` });
console.log("CARD:", (await page.getByTestId("star-card").innerText()).replace(/\s+/g, " ").slice(0, 120));
await page.keyboard.press("Escape");
console.log("READY_FOR_APPROVAL", new Date().toISOString());
const before = await count();
let after = before;
const t0 = Date.now();
while (Date.now() - t0 < 60000) { await page.waitForTimeout(1000); after = await count(); if (after !== before) break; }
console.log("REALTIME:", before, "->", after, `after ${((Date.now() - t0) / 1000).toFixed(1)}s`);
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/12c-new-star.png` });
await page.getByTestId("btn-finale").click();
await page.waitForTimeout(15000);
await page.screenshot({ path: `${out}/17-finale-end.png` });
console.log("ERRORS:", JSON.stringify(errors));
await browser.close();
