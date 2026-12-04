// Moderation round-trip on an open page: approved wish appears live; removed wish disappears.
import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
for (let i = 0; i < 30; i++) { try { await page.goto(process.argv[2] ?? "http://localhost:3000"); break; } catch { await page.waitForTimeout(1000); } }
await page.getByTestId("skip-intro").click();
await page.getByTestId("enter-village").click({ timeout: 20000 });
await page.waitForTimeout(3000);
await page.keyboard.press("5"); await page.waitForTimeout(4000);
const count = async () => (await page.getByTestId("star-count").innerText()).replace(/\s+/g, " ");
const num = async () => (await count()).split(" ")[0];
const waitChange = async (label) => { const b = await count(); const t0 = Date.now(); const bn = await num(); let a = b; while (Date.now() - t0 < 80000) { await page.waitForTimeout(1000); a = await count(); if ((await num()) !== bn) break; } console.log(label, b, "->", a, `${((Date.now() - t0) / 1000).toFixed(1)}s`); };
await page.waitForTimeout(2000);
if (process.argv[3] !== "delete-only") { console.log("STEP1_APPROVE", await count()); await waitChange("APPEAR:"); }
console.log("STEP2_DELETE");
await waitChange("DISAPPEAR:");
console.log("ERRORS:", JSON.stringify(errors));
await browser.close();
