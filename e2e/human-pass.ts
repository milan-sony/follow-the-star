/**
 * A "human" click-through of the whole site against a running server (npx tsx e2e/human-pass.ts).
 *
 * Part A — fresh visitor, 1920×1080: opening → help card → travel gating (keys, journey bar, map)
 *   → every story in every place (English and Malayalam on the first) → each hidden-object hunt
 *   (every item must be the top element at its own centre, then found) → settings, help, sound
 *   → wishing sky + browse list → finale.
 * Part B — 1280×720 with saved progress and mocked /api/chat + /api/stars (no real API key or live
 *   wishes are touched): chat panel, suggestions, switching characters, errors, plain-text replies,
 *   "Chat with" from story cards; 60 test stars in the sky, list pages, search, long-text wrapping;
 *   layout checks (dialogs inside the window, no horizontal overflow) in both languages.
 * Console errors and page errors fail the run.
 */
import fs from "node:fs";
import { chromium, type Page, type BrowserContext } from "@playwright/test";
import { STORIES, LOCATIONS } from "../src/content/stories";
import { HUNTS } from "../src/content/games";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = "e2e/screenshots/human";
fs.mkdirSync(OUT, { recursive: true });
const fails: string[] = [];
const errors: string[] = [];
let passes = 0;

function check(ok: boolean, msg: string) {
  if (ok) passes++;
  else fails.push(msg);
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}`);
}

function watch(page: Page, tag: string) {
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    // realtime websocket noise when Supabase is unreachable is reported by the sky's own status, not an error
    if (/websocket|realtime/i.test(t)) return;
    // the chat test sends "please fail now" on purpose and the mocked server answers 429
    if (tag === "B" && /status of 429/.test(t)) return;
    errors.push(`${tag} console: ${t}`);
  });
}

const shot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png` });
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** A dialog/panel must sit fully inside the window and not scroll sideways. */
async function layoutOk(page: Page, testId: string, label: string) {
  const el = page.getByTestId(testId);
  if (!(await el.count())) return check(false, `${label}: ${testId} present`);
  const r = await el.evaluate((n) => {
    const b = n.getBoundingClientRect();
    const over: string[] = [];
    n.querySelectorAll("*").forEach((c) => {
      const e = c as HTMLElement;
      if (e.classList.contains("sr-only")) return; // visually hidden text for screen readers
      if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== "visible" && e.clientWidth > 0) over.push(e.className || e.tagName);
    });
    return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: innerWidth, h: innerHeight, sw: (n as HTMLElement).scrollWidth, cw: (n as HTMLElement).clientWidth, over };
  });
  check(r.l >= 0 && r.t >= 0 && r.r <= r.w + 1 && r.b <= r.h + 1, `${label}: inside the window (${Math.round(r.l)},${Math.round(r.t)})–(${Math.round(r.r)},${Math.round(r.b)}) of ${r.w}×${r.h}`);
  check(r.sw <= r.cw + 2 && r.over.length === 0, `${label}: no sideways overflow ${r.over.slice(0, 3).join(", ")}`);
}

async function noticeToast(page: Page) {
  const t = page.locator('[data-tone="notice"]').last();
  try {
    await t.waitFor({ timeout: 2500 });
    return await t.innerText();
  } catch {
    return "";
  }
}

async function locName(page: Page) {
  return page.evaluate(() => {
    const st = JSON.parse(localStorage.getItem("fts-v1") ?? "{}");
    return st?.state?.progress?.visited as string[] | undefined;
  });
}

/** How many points of a 15×15 grid over the place a mouse click would actually reach it (after focus brings it into view). */
async function mouseReach(page: Page, id: string) {
  return page.locator(`[data-hotspot="${id}"]`).first().evaluate((n) => {
    const r = n.getBoundingClientRect();
    let hits = 0;
    for (let i = 1; i <= 15; i++)
      for (let j = 1; j <= 15; j++) {
        const x = r.left + (r.width * i) / 16;
        const y = r.top + (r.height * j) / 16;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        const hit = document.elementFromPoint(x, y);
        if (hit && n.contains(hit)) hits++;
      }
    return hits;
  });
}

async function openStory(page: Page, id: string, mouseCheck = false) {
  const h = page.locator(`[data-hotspot="${id}"]`).first();
  if (!(await h.count())) return false;
  await h.focus();
  if (mouseCheck) {
    await sleep(450);
    const n = await mouseReach(page, id);
    check(n > 0, `${id}: reachable with the mouse (${n}/225 sample points)`);
  }
  await page.keyboard.press("Enter");
  try {
    await page.getByTestId("story-panel").waitFor({ timeout: 4000 });
    return true;
  } catch {
    return false;
  }
}

async function closeStory(page: Page) {
  await page.getByTestId("story-panel").getByRole("button", { name: /close/i }).first().click();
  await page.getByTestId("story-panel").waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
}

async function playHunt(page: Page, storyId: string, huntId: keyof typeof HUNTS) {
  if (!(await openStory(page, storyId))) return check(false, `${huntId}: story ${storyId} opens`);
  await page.getByTestId("story-game").click();
  await page.getByTestId("game-start").click({ timeout: 4000 });
  const tracker = page.getByTestId("hunt-tracker");
  await tracker.waitFor({ timeout: 4000 });
  const def = HUNTS[huntId];
  const icons = await tracker.locator("li svg").count();
  check(icons === def.items.length, `${huntId}: tracker shows ${icons}/${def.items.length} item pictures`);
  await shot(page, `hunt-${huntId}`);
  for (const it of def.items) {
    const item = page.locator(`[data-hidden-item="${huntId}:${it.id}"]`).first();
    if (!(await item.count())) {
      check(false, `${huntId}:${it.id} is in the scene`);
      continue;
    }
    await item.focus();
    await sleep(450);
    const top = await item.evaluate((n) => {
      const b = n.getBoundingClientRect();
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      if (b.width > 200 || b.height > 200) return `drawn in the wrong place (${Math.round(b.width)}×${Math.round(b.height)} box)`;
      if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return "offscreen";
      const hit = document.elementFromPoint(x, y);
      return hit && n.contains(hit) ? "top" : `covered by ${(hit as Element | null)?.closest("[data-hotspot],[data-hidden-item]")?.getAttribute("data-hotspot") ?? (hit as Element | null)?.tagName}`;
    });
    check(top === "top" || top === "offscreen", `${huntId}:${it.id} clickable at its centre (${top})`);
    await page.keyboard.press("Enter");
    await sleep(250);
  }
  const done = await page.evaluate((id) => (JSON.parse(localStorage.getItem("fts-v1") ?? "{}")?.state?.progress?.completed ?? []).includes(id), huntId);
  check(done, `${huntId}: completed after finding every item`);
  await sleep(400);
}

async function travel(page: Page, key: string) {
  await page.keyboard.press(key);
  await sleep(3800);
}

// ---------------------------------------------------------------- Part A
async function partA(ctx: BrowserContext) {
  const page = await ctx.newPage();
  watch(page, "A");
  await page.goto(BASE);
  await sleep(1200);
  await shot(page, "a01-opening");
  await page.getByTestId("skip-intro").click();
  await page.getByTestId("enter-village").click({ timeout: 20000 });
  const help = page.getByTestId("help-start");
  check(await help.waitFor({ timeout: 9000 }).then(() => true, () => false), "help card opens by itself on the first visit");
  await shot(page, "a02-help-card");
  await layoutOk(page, "help", "help card 1920");
  await help.click();
  await sleep(600);

  // gating
  await page.keyboard.press("2");
  let t = await noticeToast(page);
  check(/Discover every story/i.test(t), `key 2 blocked with a notice: "${t.slice(0, 70)}…"`);
  await shot(page, "a03-blocked");
  await page.getByTestId("node-bethlehem").click();
  t = await noticeToast(page);
  check(/Discover every story/i.test(t), "journey bar blocked with a notice");
  await page.getByTestId("btn-map").click();
  await sleep(400);
  check((await page.getByTestId("map-bethlehem").getAttribute("data-locked")) !== null, "map marks Bethlehem as locked");
  await shot(page, "a04-map-locked");
  await page.getByTestId("map-bethlehem").click();
  t = await noticeToast(page);
  check(/Discover every story/i.test(t), "map click blocked with a notice");
  check(!((await locName(page)) ?? []).includes("bethlehem"), "still in Nazareth after blocked travel");

  const keys: Record<string, string> = { nazareth: "2", bethlehem: "3", shepherds: "4", stable: "5" };
  const hunts: Record<string, [string, keyof typeof HUNTS][]> = {
    nazareth: [["nz-hunt", "nazareth-hunt"]],
    bethlehem: [
      [STORIES.find((s) => s.game?.id === "market-hunt")!.id, "market-hunt"],
      [STORIES.find((s) => s.game?.id === "workshop-hunt")!.id, "workshop-hunt"],
    ],
    shepherds: [[STORIES.find((s) => s.game?.id === "sheep-hunt")!.id, "sheep-hunt"]],
    stable: [[STORIES.find((s) => s.game?.id === "stable-hunt")!.id, "stable-hunt"]],
  };
  for (const loc of ["nazareth", "bethlehem", "shepherds", "stable"] as const) {
    const stories = STORIES.filter((s) => s.location === loc);
    let first = true;
    for (const s of stories) {
      const ok = await openStory(page, s.id, true);
      check(ok, `${loc}: story "${s.title}" opens`);
      if (!ok) continue;
      if (first) {
        await shot(page, `a-${loc}-story-en`);
        await layoutOk(page, "story-panel", `${loc} story card EN 1920`);
        if (await page.getByTestId("lang-ml").count()) {
          await page.getByTestId("lang-ml").click();
          await sleep(500);
          await shot(page, `a-${loc}-story-ml`);
          await layoutOk(page, "story-panel", `${loc} story card ML 1920`);
          await page.getByTestId("lang-en").click();
        }
        first = false;
      }
      await closeStory(page);
    }
    const count = await page.getByTestId("story-count").innerText();
    check(/All stories here discovered/i.test(count), `${loc}: counter says all discovered ("${count}")`);
    for (const [sid, hid] of hunts[loc]) await playHunt(page, sid, hid);
    if (loc === "stable") {
      const chatOn = ((await (await page.request.get(`${BASE}/api/chat`)).json()) as { available: boolean }).available;
      check((await page.getByTestId("open-chat").count()) === (chatOn ? 1 : 0), `chat button ${chatOn ? "shown (server has a key)" : "hidden (no API key)"}`);
      await shot(page, "a-stable");
    }
    await travel(page, keys[loc]);
    const v = (await locName(page)) ?? [];
    const next = LOCATIONS.find((l) => l.order === LOCATIONS.find((x) => x.id === loc)!.order + 1)!.id;
    check(v.includes(next), `travelled on to ${next}`);
    await shot(page, `a-arrive-${next}`);
  }

  // wishing sky
  check(await page.getByTestId("sky-bar").isVisible(), "wishing sky bar visible");
  await page.getByTestId("open-wish-list").click();
  await page.getByTestId("wish-search").waitFor({ timeout: 4000 });
  await page.getByTestId("wish-search").fill("zzqx no such wish");
  await sleep(1500);
  check(/No wishes match|No wishes here|isn’t connected/i.test(await page.getByTestId("wish-list").innerText()), "search with no match says so");
  await shot(page, "a-wish-list-empty-search");
  await page.keyboard.press("Escape");

  // settings, help, sound
  await page.getByTestId("btn-settings").click();
  await sleep(400);
  await shot(page, "a-settings");
  await page.getByTestId("test-voice").click();
  await sleep(1200);
  await page.keyboard.press("Escape");
  await page.getByTestId("btn-help").click();
  await sleep(400);
  check(await page.getByTestId("help-start").isVisible(), "help opens from the toolbar");
  await page.keyboard.press("Escape");
  const sound = page.getByTestId("btn-sound");
  const before = await sound.getAttribute("aria-pressed");
  await sound.click();
  check((await sound.getAttribute("aria-pressed")) !== before, "sound button toggles");
  await sound.click();

  // finale
  if (await page.getByTestId("btn-finale").count()) {
    await page.getByTestId("btn-finale").click();
    await sleep(5000);
    await shot(page, "a-finale");
    check(/MERRY CHRISTMAS/i.test(await page.locator("body").innerText()), "finale shows Merry Christmas");
  } else check(false, "finale button available after the stable");
  await page.close();
}

// ---------------------------------------------------------------- Part B
const allStories = STORIES.map((s) => s.id);
const seeded = JSON.stringify({
  state: {
    progress: { introSeen: true, helpSeen: true, visited: LOCATIONS.map((l) => l.id), discovered: allStories, completed: [], wishSubmitted: false, finaleSeen: true },
    settings: {},
  },
  version: 1,
});

const CATS = ["general", "prayer", "hope", "family", "peace", "gratitude", "blessing"];
const fixtures = Array.from({ length: 60 }, (_, i) => ({
  id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
  name: i % 4 === 0 ? null : i === 7 ? "Anna-Maria Konstantinopoulou-Vanderbilt" : `Friend ${i}`,
  message:
    i === 3
      ? "Peace " + "x".repeat(200) // one very long unbroken word
      : i === 5
        ? "<b>not bold</b> <img src=x onerror=alert(1)> peace to everyone"
        : `Wish number ${i}: ${i % 3 === 0 ? "peace on earth and joy to all" : "light and hope for every family this Christmas"}`,
  category: CATS[i % CATS.length],
  featured: i % 17 === 0,
  approvedAt: new Date(Date.now() - i * 3600_000).toISOString(),
}));

async function mockApis(ctx: BrowserContext, chatCalls: string[]) {
  await ctx.route("**/api/chat", async (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fulfill({ json: { available: true } });
    const body = req.postDataJSON() as { character: string; messages: { role: string; content: string }[] };
    const last = body.messages[body.messages.length - 1].content;
    chatCalls.push(`${body.character}:${body.messages.length}:${last}`);
    if (/fail/i.test(last)) return route.fulfill({ status: 429, json: { error: "You’re chatting very fast. Please wait a few minutes before the next message." } });
    const parts = [`Peace be with you. `, `You asked: ${last} `, `<img src=x onerror=alert(1)>`];
    return route.fulfill({ status: 200, contentType: "application/x-ndjson", body: parts.map((p) => JSON.stringify({ t: p })).join("\n") + "\n" + JSON.stringify({ done: true }) + "\n" });
  });
  await ctx.route("**/api/stars**", async (route) => {
    const u = new URL(route.request().url());
    if (u.searchParams.get("list") !== "1") return route.fulfill({ json: { configured: true, total: fixtures.length, stars: fixtures } });
    const q = (u.searchParams.get("q") ?? "").toLowerCase();
    const cat = u.searchParams.get("category");
    const all = fixtures.filter((f) => (!q || f.message.toLowerCase().includes(q) || (f.name ?? "").toLowerCase().includes(q)) && (!cat || f.category === cat));
    const page = Number(u.searchParams.get("page") ?? 0);
    return route.fulfill({ json: { configured: true, total: all.length, page, pages: Math.max(1, Math.ceil(all.length / 24)), stars: all.slice(page * 24, page * 24 + 24) } });
  });
}

async function enterSeeded(page: Page) {
  await page.goto(BASE);
  await sleep(800);
  if (await page.getByTestId("skip-intro").count()) await page.getByTestId("skip-intro").click();
  await page.getByTestId("enter-village").click({ timeout: 20000 });
  await sleep(3800);
}

async function partB(ctx: BrowserContext) {
  const chatCalls: string[] = [];
  await ctx.addInitScript((v) => {
    if (!sessionStorage.getItem("seeded")) {
      localStorage.setItem("fts-v1", v);
      sessionStorage.setItem("seeded", "1");
    }
  }, seeded);
  await mockApis(ctx, chatCalls);
  const page = await ctx.newPage();
  watch(page, "B");
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });
  await enterSeeded(page);
  check((await page.getByTestId("help-start").count()) === 0, "help card not shown again once seen");
  await travel(page, "4");

  // chat
  const launcher = page.getByTestId("open-chat");
  check(await launcher.isVisible().catch(() => false), "chat button shown on the stable page when chat is available");
  await shot(page, "b-stable-launcher");
  await launcher.click();
  const panel = page.getByTestId("chat-panel");
  await panel.waitFor({ timeout: 3000 });
  check(/AI storyteller/.test(await page.getByTestId("chat-notice").innerText()) && /personal details/.test(await page.getByTestId("chat-notice").innerText()), "AI and privacy notice shown");
  await layoutOk(page, "chat-panel", "chat panel 1280×720");
  await shot(page, "b-chat-open");
  await page.getByTestId("chat-suggestion").first().click();
  await page.getByTestId("chat-reply").first().waitFor({ timeout: 4000 });
  const reply = await page.getByTestId("chat-reply").first().innerText();
  check(reply.includes("You asked:") && reply.includes("<img"), "streamed reply shown as plain text");
  check((await panel.locator("img").count()) === 0 && dialogs === 0, "reply HTML is not executed");
  check(chatCalls[0]?.startsWith("mary:1:"), `request sends character + conversation (${chatCalls[0]})`);
  await page.getByTestId("chat-input").fill("And what about the donkey?");
  await page.keyboard.press("Enter");
  await sleep(600);
  check(chatCalls[1]?.startsWith("mary:3:"), `follow-up sends the whole conversation (${chatCalls[1]})`);
  await shot(page, "b-chat-conversation");
  await page.getByTestId("chat-with-joseph").click();
  check(/Joseph/.test(await panel.innerText()) && (await page.getByTestId("chat-reply").count()) === 0, "switching to Joseph starts his own conversation");
  await page.getByTestId("chat-input").fill("please fail now");
  await page.getByTestId("chat-send").click();
  await page.getByTestId("chat-error").waitFor({ timeout: 3000 });
  check((await page.getByTestId("chat-input").inputValue()) === "please fail now", "on an error the message goes back into the box");
  await shot(page, "b-chat-error");
  await page.getByTestId("chat-with-mary").click();
  check((await page.getByTestId("chat-reply").count()) === 2, "Mary's conversation is still there after switching back");
  await page.getByTestId("chat-new").click();
  check((await page.getByTestId("chat-reply").count()) === 0, "New chat clears the conversation");
  await page.keyboard.press("Escape");
  check((await panel.count()) === 0, "Escape closes the chat");
  // from a story card
  await openStory(page, "st-mary");
  check(await page.getByTestId("story-chat").isVisible(), "story card offers “Chat with Mary”");
  await layoutOk(page, "story-panel", "Mary story card EN 1280×720");
  await page.getByTestId("lang-ml").click();
  await sleep(400);
  await shot(page, "b-story-ml-1280");
  await layoutOk(page, "story-panel", "Mary story card ML 1280×720");
  await page.getByTestId("lang-en").click();
  await page.getByTestId("story-chat").click();
  check((await page.getByTestId("story-panel").count()) === 0 && (await panel.isVisible()), "Chat with Mary swaps the story card for the chat");
  await page.getByRole("button", { name: "Close chat" }).click();
  for (const st of ["st-jesus", "st-animals", "st-star"]) {
    await openStory(page, st);
    check((await page.getByTestId("story-chat").count()) === 0, `no chat button on ${st} (Jesus, animals and the star don't chat)`);
    await closeStory(page);
  }

  // panels at 1280×720
  await page.getByTestId("btn-settings").click();
  await sleep(300);
  await layoutOk(page, "settings", "settings 1280×720");
  await shot(page, "b-settings-1280");
  await page.keyboard.press("Escape");
  await page.getByTestId("btn-help").click();
  await sleep(300);
  await layoutOk(page, "help", "help 1280×720");
  await shot(page, "b-help-1280");
  await page.keyboard.press("Escape");
  await page.getByTestId("btn-map").click();
  await sleep(300);
  await layoutOk(page, "journey-map", "map 1280×720");
  await shot(page, "b-map-1280");
  await page.keyboard.press("Escape");

  // wish sky with 60 test stars
  await travel(page, "5");
  await sleep(1500);
  const stars = await page.getByTestId("wish-star").count();
  check(stars === 60, `all 60 test wishes shine as stars (${stars})`);
  const sizes = await page.getByTestId("wish-star").evaluateAll((els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().width))).size);
  check(sizes >= 8, `stars come in many sizes (${sizes} distinct)`);
  const durations = await page.locator("[data-testid=wish-star] g[style]").evaluateAll((els) => new Set(els.map((e) => (e as SVGElement).style.animationDuration)).size);
  check(durations >= 20, `stars twinkle at different speeds (${durations} distinct)`);
  await shot(page, "b-sky-60");
  await page.getByTestId("open-wish-list").click();
  await page.getByTestId("wish-items").waitFor({ timeout: 4000 });
  check((await page.locator("[data-testid=wish-items] li").count()) === 24, "list shows 24 wishes per page");
  check(/Page 1 of 3/.test(await page.getByTestId("wish-page").innerText()), "pager says Page 1 of 3");
  await layoutOk(page, "wish-list", "wish list 1280×720");
  await shot(page, "b-wish-list-p1");
  await page.getByTestId("wish-next").click();
  await sleep(700);
  check(/Page 2 of 3/.test(await page.getByTestId("wish-page").innerText()), "Older → goes to page 2");
  await page.getByTestId("wish-next").click();
  await sleep(700);
  check(await page.getByTestId("wish-next").isDisabled(), "Older → disabled on the last page");
  await page.getByTestId("wish-prev").click();
  await sleep(700);
  await page.getByTestId("wish-search").fill("peace");
  await sleep(1200);
  const pg = await page.getByTestId("wish-page").innerText();
  check(/Page 1 of 1/.test(pg) && /match/.test(pg), `search filters and resets to page 1 ("${pg}")`);
  check((await page.locator("[data-testid=wish-items] img").count()) === 0 && dialogs === 0, "wish HTML is shown as text");
  await layoutOk(page, "wish-list", "wish list with long words");
  await shot(page, "b-wish-search");
  await page.keyboard.press("Escape");
  // click a star that is on screen and not covered, the way a person would
  const pt = await page.getByTestId("wish-star").evaluateAll((els) => {
    for (const e of els) {
      const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (x < 40 || y < 120 || x > innerWidth - 40 || y > innerHeight - 200) continue;
      const hit = document.elementFromPoint(x, y);
      if (hit && e.contains(hit)) return { x, y };
    }
    return null;
  });
  check(!!pt, "a wish star is visible and clickable on screen");
  if (pt) await page.mouse.click(pt.x, pt.y);
  await sleep(400);
  check(await page.getByTestId("star-card").isVisible(), "clicking a star opens its wish card");
  await shot(page, "b-star-card");
  await page.close();
}

async function main() {
  const browser = await chromium.launch();
  try {
    const a = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    await partA(a);
    await a.close();
    const b = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await partB(b);
    await b.close();
  } catch (e) {
    fails.push(`crashed: ${(e as Error).message.split("\n")[0]}`);
    console.log("CRASH", e);
  } finally {
    await browser.close();
  }
  console.log(`\n${passes} passed, ${fails.length} failed`);
  if (fails.length) console.log("FAILED:\n- " + fails.join("\n- "));
  console.log(errors.length ? "ERRORS:\n- " + [...new Set(errors)].join("\n- ") : "no console/page errors");
  process.exit(fails.length || errors.length ? 1 : 0);
}

void main();
