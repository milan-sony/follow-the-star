// End-to-end check of wish submission + the admin dashboard. Needs e2e/test-users.json (see _admin-users.mjs).
import { chromium } from "@playwright/test";
import fs from "node:fs";
const BASE = "http://localhost:3000";
const users = JSON.parse(fs.readFileSync(new URL("./test-users.json", import.meta.url), "utf8"));
const log = (...a) => console.log(...a);
const browser = await chromium.launch();
const errors = [];

// --- 1. unauthenticated → login
{
  const page = await browser.newPage();
  const r0 = await page.request.get(`${BASE}/admin/wishes`, { maxRedirects: 0 });
  log("1 unauth /admin/wishes → HTTP", r0.status(), r0.headers()["location"]);
  const res = await page.request.get(`${BASE}/admin`);
  log("  X-Robots-Tag:", res.headers()["x-robots-tag"]);
  await page.close();
}

// --- 2. visitor: more than one wish is allowed
const visitor = await browser.newContext();
{
  const r = visitor.request;
  const send = (m) => r.post(`${BASE}/api/wishes`, { headers: { origin: BASE }, data: { name: "Admin test", message: m, category: "hope", elapsedMs: 6000 } });
  let p = await send("[admin test] Hope and light for every family this Christmas");
  log("  first wish:", p.status(), JSON.stringify(await p.json()));
  p = await send("[admin test] A second, different wish from the same person");
  log("  second wish:", p.status(), JSON.stringify(await p.json()));
  // the form in the game: send a wish, then "Share another wish" brings the empty form back
  const page = await visitor.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(BASE);
  await page.getByTestId("skip-intro").click();
  await page.getByTestId("enter-village").click({ timeout: 20000 });
  await page.waitForTimeout(3500);
  await page.keyboard.press("5");
  await page.getByTestId("open-wish-form").waitFor({ timeout: 20000 }).catch(async () => {
    await page.screenshot({ path: "e2e/screenshots/30-fail.png" });
    throw new Error("crib not reached");
  });
  await page.getByTestId("open-wish-form").click();
  await page.locator("#wish-message").fill("[admin test] A third wish, sent through the form");
  await page.waitForTimeout(2600);
  await page.getByTestId("wish-submit").click();
  await page.getByTestId("wish-success").waitFor({ timeout: 10000 });
  await page.getByTestId("wish-another").click();
  await page.getByTestId("wish-submit").waitFor({ timeout: 5000 });
  log("  form: success shown, then an empty form for another wish");
  await page.screenshot({ path: "e2e/screenshots/30-wish-another.png" });
  await page.close();
}

// --- 3. non-admin account → access denied
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${BASE}/admin/login`);
  await page.getByTestId("admin-email").fill(users.plain.email);
  await page.getByTestId("admin-password").fill("wrong-password");
  await page.getByTestId("admin-submit").click();
  await page.getByTestId("admin-login-error").waitFor();
  log("3 wrong password:", await page.getByTestId("admin-login-error").innerText(), "| email kept:", await page.getByTestId("admin-email").inputValue() === users.plain.email);
  await page.getByTestId("admin-password").fill(users.plain.password);
  await page.getByTestId("admin-submit").click();
  await page.getByText("Access denied").waitFor({ timeout: 10000 });
  log("  non-admin sees: Access denied at", new URL(page.url()).pathname);
  await page.goto(`${BASE}/admin/wishes?status=all`);
  log("  non-admin wishes page lists wishes:", await page.getByTestId("admin-wish").count());
  await ctx.close();
}

// --- 4. admin
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(`${BASE}/admin/login`);
await page.getByTestId("admin-email").fill(users.admin.email);
await page.getByTestId("admin-password").fill(users.admin.password);
await page.getByTestId("admin-submit").click();
await page.waitForURL(`${BASE}/admin`);
log("4 admin signed in → overview; pending card:", await page.locator('[data-testid="stat-Waiting for review"]').innerText().then((t) => t.replace(/\n/g, " ")));
await page.screenshot({ path: "e2e/screenshots/31-admin-overview.png", fullPage: true });

await page.goto(`${BASE}/admin/wishes?status=pending&q=admin%20test`);
await page.getByTestId("admin-wishes").waitFor();
const row = page.getByTestId("admin-wish").first();
log("  pending rows:", await page.getByTestId("admin-wish").count());
await page.screenshot({ path: "e2e/screenshots/32-admin-wishes.png", fullPage: true });
await row.getByTestId("wish-approve").click();
await page.getByText("Approved.").waitFor({ timeout: 10000 });
await page.getByTestId("admin-wish").first().waitFor({ state: "detached", timeout: 10000 }).catch(() => {});
let stars = await (await page.request.get(`${BASE}/api/stars`)).json();
log("  after approve, public stars:", stars.total, "| row now under pending:", await page.getByTestId("admin-wish").count());

await page.goto(`${BASE}/admin/wishes?status=approved&q=admin%20test`);
await page.getByTestId("wish-feature").first().click();
await page.getByText("Featured", { exact: false }).first().waitFor();
stars = await (await page.request.get(`${BASE}/api/stars`)).json();
log("  featured in public data:", stars.stars[0]?.featured);
await page.getByTestId("wish-hide").first().click();
await page.getByText("Hidden.").waitFor();
stars = await (await page.request.get(`${BASE}/api/stars`)).json();
log("  after hide, public stars:", stars.total);

await page.goto(`${BASE}/admin/wishes?status=hidden&q=admin%20test`);
const del = page.getByTestId("wish-delete").first();
await del.click();
log("  delete armed:", await del.innerText());
await del.click();
await page.getByText("Deleted permanently.").waitFor();
const g2 = await visitor.request.get(`${BASE}/api/wishes`);
log("  after delete, visitor may share again:", JSON.stringify(await g2.json()));

// --- 5. content editing
await page.goto(`${BASE}/admin/content`);
await page.getByTestId("story-title-input").fill("Mary of Nazareth (edited by admin test)");
await page.getByTestId("content-save").click();
await page.getByText("Saved.", { exact: false }).waitFor({ timeout: 10000 });
await page.waitForTimeout(500);
let content = await (await page.request.get(`${BASE}/api/content`)).json();
log("5 content override live:", JSON.stringify(content.overrides?.stories?.["nz-marys-house"]?.title));
await page.screenshot({ path: "e2e/screenshots/33-admin-content.png" });
const restore = page.getByTestId("content-reset");
await restore.waitFor({ timeout: 10000 });
log("  restore button appeared after save (page refreshed):", await restore.innerText());
await restore.click();
await restore.click();
await page.getByText("Restored the original", { exact: false }).waitFor({ timeout: 10000 });
content = await (await page.request.get(`${BASE}/api/content`)).json();
log("  after restore:", JSON.stringify(content.overrides));

// sign out
await page.goto(`${BASE}/admin`);
await page.getByRole("button", { name: "Sign out" }).click();
await page.waitForURL(`${BASE}/admin/login`);
await page.goto(`${BASE}/admin`);
log("6 after sign out /admin →", new URL(page.url()).pathname);
log("page errors:", JSON.stringify(errors));
await browser.close();
