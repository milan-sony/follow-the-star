// The in-game form: send a wish, press "Share another wish", send a second one.
// Cleanup afterwards: delete rows whose message starts with "[form test]".
import { chromium } from "@playwright/test";
import { seed } from "./seed.mjs";
const BASE = process.env.BASE ?? "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await seed(page);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(BASE);
if (await page.getByTestId("skip-intro").count()) await page.getByTestId("skip-intro").click();
await page.getByTestId("enter-village").click({ timeout: 20000 });
await page.waitForTimeout(3500);
await page.keyboard.press("5");
await page.getByTestId("open-wish-form").waitFor({ timeout: 20000 });
console.log("crib button before:", await page.getByTestId("open-wish-form").innerText());
await page.getByTestId("open-wish-form").click();
for (const n of [1, 2]) {
  await page.locator("#wish-message").fill(`[form test] wish number ${n} for a peaceful Christmas`);
  await page.waitForTimeout(2600); // the form ignores instant (bot-like) submissions
  await page.getByTestId("wish-submit").click();
  await page.getByTestId("wish-success").waitFor({ timeout: 10000 });
  console.log(`wish ${n}: success shown`);
  if (n === 1) {
    await page.getByTestId("wish-another").click();
    console.log("after 'Share another wish', message box is empty:", (await page.locator("#wish-message").inputValue()) === "");
  }
}
await page.screenshot({ path: "e2e/screenshots/32-wish-repeat.png" });
await page.keyboard.press("Escape");
await page.waitForTimeout(500);
console.log("crib button after:", await page.getByTestId("open-wish-form").innerText());
console.log("page errors:", errors);
await browser.close();
