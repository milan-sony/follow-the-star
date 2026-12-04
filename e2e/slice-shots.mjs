// Vertical-slice screenshots for art-direction review (not a test).
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3100";
const out = "e2e/screenshots";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text() + " @ " + (m.location()?.url ?? "")));
page.on("response", (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()} ${r.url()}`));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(base);
await page.waitForTimeout(4500);
await page.screenshot({ path: `${out}/01-opening-mid.png` });
await page.getByTestId("skip-intro").click();
await page.getByText("ENTER THE VILLAGE").waitFor({ timeout: 20000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: `${out}/02-opening-title.png` });
// go straight to Bethlehem
await page.evaluate(() => 0);
await page.getByTestId("enter-village").click();
await page.waitForTimeout(3200);
await page.keyboard.press("2");
await page.waitForTimeout(3400);
await page.screenshot({ path: `${out}/03-bethlehem.png` });
console.log("LAYERS:", await page.evaluate(() => [...document.querySelectorAll("main div[style*='transform']")].map((e) => e.style.transform + " " + e.clientWidth + "x" + e.clientHeight)));
// open bakery story
const bakery = page.locator('[data-hotspot="bt-bakery"], [aria-label^="The Bakery"]').first();
await bakery.focus();
await page.keyboard.press("Enter");
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/04-bakery-story.png` });
await page.getByTestId("story-game").click();
await page.waitForTimeout(800);
await page.getByTestId("game-start").click();
await page.waitForTimeout(1000);
await page.screenshot({ path: `${out}/05-basket-game.png` });
// hint path
await page.getByTestId("game-hint").click();
await page.waitForTimeout(300);
console.log("HINT1:", await page.locator("[data-tone]").first().innerText());
await page.screenshot({ path: `${out}/05b-basket-hint.png` });
await page.getByTestId("game-restart").click().catch(() => undefined);
// play all three orders (hint may have glowed an item but did not add one on tick 1)
const orders = [{ bread: 2, figs: 1 }, { bread: 3, olives: 1, cheese: 1 }, { bread: 1, honey: 1, grapes: 1 }];
for (const o of orders) {
  for (const [item, n] of Object.entries(o)) for (let k = 0; k < n; k++) await page.getByTestId(`shelf-${item}`).click();
  await page.getByTestId("basket-deliver").click();
  await page.waitForTimeout(700);
}
const ok = await page.getByTestId("game-success").isVisible().catch(() => false);
console.log("BASKET_SUCCESS:", ok);
await page.screenshot({ path: `${out}/05c-basket-success.png` });
await page.getByTestId("game-continue").click().catch(() => undefined);
await page.waitForTimeout(400);
await page.keyboard.press("Escape");
await page.waitForTimeout(400);
await page.keyboard.press("4");
await page.waitForTimeout(3600);
await page.screenshot({ path: `${out}/06-stable.png` });
console.log("ERRORS:", JSON.stringify(errors, null, 1));
await browser.close();
