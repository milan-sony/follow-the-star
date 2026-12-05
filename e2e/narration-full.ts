/**
 * Plays one whole story panel (heading, narration, two verses, tradition note) in each language and
 * checks that every segment was heard as a recording, never the browser's own voice. Then clicks
 * the Settings "Test" button in each language. Needs a running server: npx tsx e2e/narration-full.ts
 */
import { seed } from "./seed.mjs";
import { chromium, type Page } from "@playwright/test";
import { STORIES } from "../src/content/stories";
import { STORIES_ML } from "../src/content/stories.ml";
import { SCRIPTURE } from "../src/content/scripture";
import { SCRIPTURE_ML } from "../src/content/scripture.ml";
import { buildScript, textHash } from "../src/audio/script";

const BASE = "http://localhost:3000";
const ID = "nz-path";
const st = STORIES.find((s) => s.id === ID)!;
const ml = STORIES_ML[ID];
const expected = {
  en: buildScript({ title: st.title, narration: st.narration, tradition: st.tradition, verses: st.scripture!.map((k) => ({ key: k, ...SCRIPTURE[k] })) }, "en"),
  ml: buildScript({ title: ml.title, narration: ml.narration, tradition: ml.tradition, verses: st.scripture!.map((k) => ({ key: k, ...SCRIPTURE_ML[k] })) }, "ml"),
};
const heard = (page: Page) => page.evaluate(() => (window as unknown as { __clips: string[]; __tts: number }).__clips.map((u) => u.split("/").pop()!.replace(/\.mp3(\?.*)?$/, "")));

async function main() {
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  let failed = false;
  for (const lang of ["en", "ml"] as const) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await seed(page);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.addInitScript(() => {
      const w = window as unknown as { __clips: string[]; __tts: number };
      w.__clips = [];
      w.__tts = 0;
      const p = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        this.addEventListener("playing", () => w.__clips.push(this.src), { once: true });
        return p.call(this);
      };
      if (window.speechSynthesis) {
        const sp = window.speechSynthesis.speak.bind(window.speechSynthesis);
        window.speechSynthesis.speak = (u) => {
          w.__tts++;
          return sp(u);
        };
      }
    });
    await page.goto(BASE);
    if (await page.getByTestId("skip-intro").count()) await page.getByTestId("skip-intro").click();
    await page.getByTestId("enter-village").click({ timeout: 20000 });
    await page.waitForTimeout(3400);
    const spot = page.locator('[role=button][aria-label^="The Road to Bethlehem"]');
    await spot.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(900);
    await page.getByTestId(`lang-${lang}`).click();
    await page.waitForTimeout(1200);
    await page.getByTestId("listen").click();
    // wait for narration to finish (button returns to "Listen"), up to 3 minutes
    const listenText = lang === "en" ? "Listen" : "കേൾക്കുക";
    await page.waitForFunction((t) => document.querySelector('[data-testid="listen"]')?.textContent?.includes(t), listenText, { timeout: 180000, polling: 500 });
    const got = await heard(page);
    const want = expected[lang].map((s) => textHash(s.text));
    const tts = await page.evaluate(() => (window as unknown as { __tts: number }).__tts);
    const ok = JSON.stringify(got) === JSON.stringify(want) && tts === 0;
    console.log(`${lang}: ${want.length} segments expected, ${got.length} recordings played in order: ${JSON.stringify(got) === JSON.stringify(want)}, browser voice used ${tts} times`);
    if (!ok) {
      failed = true;
      console.log("  expected", want, "\n  heard   ", got);
    }
    // Settings → Test plays the narrator in the chosen language
    await page.getByRole("button", { name: /close/i }).first().click().catch(() => page.keyboard.press("Escape"));
    await page.waitForTimeout(500);
    const before = (await heard(page)).length;
    await page.getByTestId("btn-settings").click();
    await page.getByTestId("test-voice").click();
    await page.waitForTimeout(3500);
    const after = await heard(page);
    const testClip = after.slice(before)[0];
    const wantTest = textHash(lang === "ml" ? STORIES_ML[STORIES[0].id].title : STORIES[0].title);
    const testOk = testClip === wantTest && (await page.evaluate(() => (window as unknown as { __tts: number }).__tts)) === 0;
    console.log(`${lang}: Settings Test button played the recorded title clip: ${testOk}`);
    if (!testOk) failed = true;
    if (errors.length) {
      failed = true;
      console.log("page errors", errors);
    }
    await page.close();
  }
  await browser.close();
  process.exitCode = failed ? 1 : 0;
}
void main();
